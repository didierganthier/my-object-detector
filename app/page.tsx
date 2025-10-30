'use client'

import { useState, useRef, useEffect } from 'react'
import { pipeline } from '@huggingface/transformers';
import roadImg from '../app/road.png'

type DetectionBox = {
  label: string
  score: number
  box: {
    xmax: number
    xmin: number
    ymax: number
    ymin: number
  }
}

export default function Home() {
  const [status, setStatus] = useState('Loading model...')
  const [detector, setDetector] = useState<any>(null)
  const [objects, setObjects] = useState<DetectionBox[]>([])
  const imageRef = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const loadModel = async () => {
      const det = await pipeline('object-detection', 'Xenova/yolos-tiny')
      setDetector(det)
      setStatus('Ready')
    }

    loadModel().catch((err) => {
      console.error('Error loading model:', err)
      setStatus('Error loading model')
    })
  }, [])

  const detectAndDrawObjects = async () => {
    if (!detector || !imageRef.current) return

    setStatus('Detecting...')
    const results = await detector(imageRef.current.src)

    // Keep only detections with >= 95% confidence
    const filtered = results.filter((r: DetectionBox) => r.score >= 0.95)
    setObjects(filtered)
    setStatus('Done!')
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-white text-white p-6">
      <h1 className="text-3xl font-bold mb-6">🧠 Object Detection Demo</h1>
      <p className="text-sm mb-4">{status}</p>

      <button
        onClick={detectAndDrawObjects}
        disabled={!detector}
        className="bg-yellow-600 hover:bg-yellow-500 disabled:bg-gray-600 text-white font-semibold px-4 py-2 rounded-md mb-6 transition-all"
      >
        Detect Objects
      </button>

      <div className="relative w-full max-w-2xl flex justify-center">
        <img ref={imageRef} src={roadImg.src} width={roadImg.width / 2} height={roadImg.height/2} alt="Scene" className="rounded-lg" />

        {objects.map((obj, i) => {
          const { label, score, box } = obj
          const color = `#${Math.floor(Math.random() * 0xffffff)
            .toString(16)
            .padStart(6, '0')}`

          return (
            <div
              key={i}
              className="absolute border-2"
              style={{
                borderColor: color,
                left: `${100 * box.xmin}%`,
                top: `${100 * box.ymin}%`,
                width: `${100 * (box.xmax - box.xmin)}%`,
                height: `${100 * (box.ymax - box.ymin)}%`,
              }}
            >
              <span
                className="absolute text-xs font-semibold px-1 py-0.5"
                style={{
                  backgroundColor: color,
                  color: 'white',
                  top: '-1rem',
                  left: '-2px',
                }}
              >
                {label}: {Math.floor(score * 100)}%
              </span>
            </div>
          )
        })}
      </div>
    </main>
  )
}
