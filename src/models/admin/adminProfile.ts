export interface AdminProfile {
    id: string
    name: string
    email: string | null
    group_type: 'A' | 'B'
    class_name?: string
    created_at: string
    updated_at: string
}
