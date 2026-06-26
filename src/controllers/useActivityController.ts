import { useState, useCallback } from 'react'
import { supabase } from '../libs/supabaseClient'
import { ActivityRepository } from '../models/repositories/activityRepository'

export function useActivityController() {
    const activityRepository = new ActivityRepository()
    const [completedActivities, setCompletedActivities] = useState<Set<string>>(new Set())
    const [isLoading, setIsLoading] = useState(false)

    const fetchCompletedActivities = useCallback(async (): Promise<void> => {
        setIsLoading(true)
        const { data } = await supabase.auth.getSession()
        if (data.session?.user?.id) {
            const result = await activityRepository.getCompletedActivities(data.session.user.id)
            setCompletedActivities(result)
        }
        setIsLoading(false)
    }, [])

    return { completedActivities, isLoading, fetchCompletedActivities }
}
