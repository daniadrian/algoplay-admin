import { useState } from 'react'
import { supabase } from '../libs/supabaseClient'
import { useAppStore } from '../stores/useAppStore'
import { UserRepository } from '../models/repositories/userRepository'
import { ProgressRepository } from '../models/repositories/progressRepository'

interface RegisterInput {
    name: string
    className: string
    email: string
    password: string
    groupType: 'A' | 'B'
}

interface SetupProfileInput {
    name: string
    className: string
    groupType: 'A' | 'B'
}

export function useUserController() {
    const userRepository = new UserRepository()
    const progressRepository = new ProgressRepository()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const { setUserSession } = useAppStore()

    function clearError(): void {
        setError(null)
    }

    async function loginWithEmail(email: string, password: string): Promise<boolean> {
        setError(null)
        setIsLoading(true)
        const { error: err } = await userRepository.signInWithEmail(email, password)
        setIsLoading(false)
        if (err) {
            setError('Email atau password salah. Coba lagi.')
            return false
        }
        return true
    }

    async function loginWithGoogle(): Promise<boolean> {
        setError(null)
        setIsLoading(true)
        const { error: err } = await userRepository.signInWithGoogle()
        if (err) {
            setError('Gagal login dengan Google. Coba lagi.')
            setIsLoading(false)
            return false
        }
        return true
    }

    async function registerWithEmail(input: RegisterInput): Promise<boolean> {
        setError(null)
        if (input.password.length < 6) {
            setError('Password minimal 6 karakter.')
            return false
        }
        setIsLoading(true)

        const { user, error: signUpErr } = await userRepository.signUpWithEmail(input.email, input.password)
        if (signUpErr || !user) {
            setError(signUpErr ?? 'Gagal mendaftar. Coba lagi.')
            setIsLoading(false)
            return false
        }

        const ok = await userRepository.createProfile(
            user.id,
            input.name.trim(),
            input.email,
            input.groupType,
            input.className.trim() || undefined,
        )
        if (!ok) {
            setError('Gagal menyimpan profil. Coba lagi.')
            setIsLoading(false)
            return false
        }

        await progressRepository.initializeUserProgress(user.id)

        setUserSession({
            id: user.id,
            name: input.name.trim(),
            email: input.email,
            className: input.className.trim() || undefined,
            groupType: input.groupType,
            xp: 0,
            level: 1,
            badges: [],
        })

        setIsLoading(false)
        return true
    }

    async function registerWithGoogle(): Promise<boolean> {
        setError(null)
        setIsLoading(true)
        const { error: err } = await userRepository.signInWithGoogle()
        if (err) {
            setError('Gagal mendaftar dengan Google. Coba lagi.')
            setIsLoading(false)
            return false
        }
        return true
    }

    async function checkExistingProfile(): Promise<boolean> {
        const { data } = await supabase.auth.getSession()
        const user = data.session?.user
        if (!user) return false

        const profile = await userRepository.getProfile(user.id)
        if (profile) {
            setUserSession({
                id: user.id,
                name: profile.name,
                email: user.email ?? '',
                className: profile.class_name ?? undefined,
                groupType: profile.group_type as 'A' | 'B',
                xp: 0,
                level: 1,
                badges: [],
            })
            return true
        }
        return false
    }

    async function setupProfile(input: SetupProfileInput): Promise<boolean> {
        setError(null)
        if (!input.name.trim()) {
            setError('Nama lengkap wajib diisi.')
            return false
        }
        setIsLoading(true)

        const { data } = await supabase.auth.getSession()
        const user = data.session?.user
        if (!user) {
            setError('Sesi tidak ditemukan. Silakan login ulang.')
            setIsLoading(false)
            return false
        }

        const ok = await userRepository.createProfile(
            user.id,
            input.name.trim(),
            user.email ?? '',
            input.groupType,
            input.className.trim() || undefined,
        )
        if (!ok) {
            setError('Gagal menyimpan profil. Coba lagi.')
            setIsLoading(false)
            return false
        }

        await progressRepository.initializeUserProgress(user.id)

        setUserSession({
            id: user.id,
            name: input.name.trim(),
            email: user.email ?? '',
            className: input.className.trim() || undefined,
            groupType: input.groupType,
            xp: 0,
            level: 1,
            badges: [],
        })

        setIsLoading(false)
        return true
    }

    async function signOut(): Promise<void> {
        await userRepository.signOut()
    }

    return {
        isLoading,
        error,
        clearError,
        loginWithEmail,
        loginWithGoogle,
        registerWithEmail,
        registerWithGoogle,
        checkExistingProfile,
        setupProfile,
        signOut,
    }
}
