import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Mail } from '../components/ui/ArtIcon.js'
import { supabase } from '../lib/supabaseClient'
import AuthLayout, { PasswordField } from '../components/auth/AuthLayout'
import { Alert, Button, Field, Input } from '../components/ui'

export default function Login({ stayOnPage = false }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resetting, setResetting] = useState(false)
  const [sent, setSent] = useState(false)
  const navigate = useNavigate()

  function switchMode() {
    setError('')
    setSent(false)
    setResetting(current => !current)
  }

  async function submit(event) {
    event.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')
    try {
      if (resetting) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/update-password`,
        })
        if (error) throw error
        setSent(true)
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        if (!stayOnPage) navigate('/')
      }
    } catch (cause) {
      if (cause.code === 'invalid_credentials') {
        setError('E-posta adresini ve şifreni kontrol edip tekrar dene.')
      } else if (cause.code === 'email_not_confirmed') {
        setError('Giriş yapmak için önce e-postana gelen bağlantıyla hesabını doğrula.')
      } else if (cause.status === 429) {
        setError('Çok fazla deneme yaptın. Biraz bekleyip tekrar dene.')
      } else {
        setError('İşlem tamamlanamadı. Bağlantını kontrol edip tekrar dene.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title={resetting ? 'Şifreni sıfırla' : 'Tekrar hoş geldin'}
      alternate={!resetting && 'register'}
      footer={resetting && (
        <Button variant="link" onClick={switchMode} disabled={loading}>Girişe dön</Button>
      )}
    >
      {error && <Alert tone="danger" className="mb-4">{error}</Alert>}
      {sent ? (
        <Alert tone="success">Sıfırlama bağlantısı için gelen kutunu ve spam klasörünü kontrol et.</Alert>
      ) : (
        <form onSubmit={submit}>
          <Field label="E-posta">
            {({ id }) => (
              <Input
                id={id}
                type="email"
                required
                icon={Mail}
                placeholder="ornek@eposta.com"
                autoComplete="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
              />
            )}
          </Field>
          {!resetting && (
            <>
              <PasswordField value={password} onChange={event => setPassword(event.target.value)} />
              <Button variant="link" className="access-forgot" disabled={loading} onClick={switchMode}>
                Şifremi unuttum
              </Button>
            </>
          )}
          <Button type="submit" size="lg" fullWidth loading={loading} iconRight={ArrowRight}>
            {resetting
              ? (loading ? 'Gönderiliyor…' : 'Bağlantıyı gönder')
              : (loading ? 'Giriş yapılıyor…' : 'Giriş yap')}
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
