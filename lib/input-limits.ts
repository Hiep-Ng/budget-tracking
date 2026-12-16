export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 128
export const USER_CODE_MAX_LENGTH = 32
export const MEMBER_NAME_MAX_LENGTH = 100
export const TRANSACTION_NOTE_MAX_LENGTH = 500

export function isPasswordLengthValid(password: string): boolean {
  return (
    password.length >= PASSWORD_MIN_LENGTH &&
    password.length <= PASSWORD_MAX_LENGTH
  )
}

export function isUserCodeWithinLimit(userCode: string): boolean {
  return userCode.length <= USER_CODE_MAX_LENGTH
}

export function isMemberNameWithinLimit(name: string): boolean {
  return name.length <= MEMBER_NAME_MAX_LENGTH
}

export function isTransactionNoteWithinLimit(note: string): boolean {
  return note.length <= TRANSACTION_NOTE_MAX_LENGTH
}
