import { Toaster, toast } from 'react-hot-toast'

export { toast }

/** App-wide notification stack (react-hot-toast default look). Mount once near the root. */
export function AppToaster() {
  return <Toaster position="top-right" />
}
