import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const SUPPORT_URL = 'https://auth.stackryze.com/en/account/support'

export function cn(...inputs) {
    return twMerge(clsx(inputs))
}
