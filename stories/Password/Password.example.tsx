import { useState } from 'react'
import { Password, PasswordProps } from '@/index'

const PasswordDemo = ({ value, ...props }: PasswordProps) => {
  const [trackedValue, setTrackedValue] = useState(value)

  const handleOnChange = (e: React.FormEvent<HTMLInputElement>) => {
    setTrackedValue(e.currentTarget.value)
  }

  return <Password {...props} value={trackedValue} onChange={handleOnChange} />
}
export { PasswordDemo }
