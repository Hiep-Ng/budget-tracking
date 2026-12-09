
import { createClient } from '@supabase/supabase-js'
import argon2 from 'argon2'
import { input, password } from '@inquirer/prompts'

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const secretKey = process.env.SUPABASE_SECRET_KEY

  if (!supabaseUrl || !secretKey) {
    throw new Error('Missing Supabase environment variables')
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  console.log('\n=== CREATE ADMIN ACCOUNT ===\n')

  const userCode = 'ADMIN001'
  const name = await input({
    message: 'Admin name:',
    validate: (value) =>
      value.trim().length > 0 || 'Name is required',
  })

  const adminPassword = await password({
    message: 'Admin password:',
    validate: (value) =>
      value.length >= 8 || 'Password must have at least 8 characters',
  })

  const confirmPassword = await password({
    message: 'Confirm password:',
  })

  if (adminPassword !== confirmPassword) {
    throw new Error('Passwords do not match')
  }

  const passwordHash = await argon2.hash(adminPassword, {
    type: argon2.argon2id,
  })

  const { error } = await supabase
    .from('app_users')
    .insert({
      user_code: userCode,
      name: name.trim(),
      password_hash: passwordHash,
      role: 'admin',
    })

  if (error) {
    throw new Error(error.message)
  }

  console.log('\nAdmin account created successfully!')
  console.log(`User ID: ${userCode}`)
  console.log(`Name: ${name.trim()}`)
}

main().catch((error) => {
  console.error('\nError:', error.message)
  process.exit(1)
})
