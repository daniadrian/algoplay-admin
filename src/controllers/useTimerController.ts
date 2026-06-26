import { useEffect, useRef, useState } from 'react'

export function useTimerController() {
    const startRef = useRef<number>(Date.now())
    const [elapsed, setElapsed] = useState(0)

    useEffect(() => {
        startRef.current = Date.now()
        const interval = setInterval(() => {
            setElapsed(Math.floor((Date.now() - startRef.current) / 1000))
        }, 1000)
        return () => clearInterval(interval)
    }, [])

    function getElapsed(): number {
        return Math.floor((Date.now() - startRef.current) / 1000)
    }

    const mins = Math.floor(elapsed / 60)
    const secs = elapsed % 60
    const formatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`

    return { elapsed, formatted, getElapsed }
}
