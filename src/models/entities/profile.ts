export interface Profile {
    id: string
    name: string
    email: string
    class_name: string | null
    group_type: 'A' | 'B'
    created_at?: string
    updated_at?: string
}
