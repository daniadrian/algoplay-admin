import { useEffect, useRef, useCallback } from 'react'
import { useAppStore } from '../stores/useAppStore'
import { ActivityRepository } from '../models/repositories/activityRepository'

interface UseTimeTrackerOptions {
    activityName: string
    autoStart?: boolean
}

export function useTimeTrackerController({ activityName, autoStart = true }: UseTimeTrackerOptions) {
    const activityRepository = new ActivityRepository()
    const {
        userSession,
        startActivity,
        stopActivity,
        getElapsedTime,
        activityStartTime
    } = useAppStore()

    const attemptCountRef = useRef(1)
    const hasStartedRef = useRef(false)

    useEffect(() => {
        if (autoStart && !hasStartedRef.current) {
            startActivity()
            hasStartedRef.current = true
        }

        return () => {
            if (hasStartedRef.current && activityStartTime) {
                const elapsed = stopActivity()
                if (userSession && elapsed > 0) {
                    activityRepository.logActivity({
                        userId: userSession.id,
                        activityName,
                        timeSpentSeconds: elapsed,
                        attemptCount: attemptCountRef.current,
                    })
                }
                hasStartedRef.current = false
            }
        }
    }, [activityName, autoStart, startActivity, stopActivity, userSession, activityStartTime])

    const finishActivity = useCallback(async (score?: number, completed?: boolean): Promise<number> => {
        const elapsed = stopActivity()

        if (userSession && elapsed > 0) {
            await activityRepository.logActivity({
                userId: userSession.id,
                activityName,
                timeSpentSeconds: elapsed,
                attemptCount: attemptCountRef.current,
                score,
                completed,
            })
        }

        hasStartedRef.current = false
        return elapsed
    }, [activityName, stopActivity, userSession])

    const incrementAttempt = useCallback((): void => {
        attemptCountRef.current += 1
    }, [])

    const resetAndRestart = useCallback((): void => {
        stopActivity()
        attemptCountRef.current = 1
        startActivity()
        hasStartedRef.current = true
    }, [startActivity, stopActivity])

    return {
        finishActivity,
        incrementAttempt,
        resetAndRestart,
        getElapsedTime,
        attemptCount: attemptCountRef.current,
        isTracking: hasStartedRef.current,
    }
}
