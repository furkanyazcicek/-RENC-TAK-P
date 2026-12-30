import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Mail, User } from '../components/ui/ArtIcon.js'
import AuthLayout, { PasswordField } from '../components/auth/AuthLayout';
import ExamProfileFields from '../components/ExamProfileFields';
import { defaultExamYear, isMissingColumnError } from '../lib/examProfile';
import { Alert, Button, Field, Input } from '../components/ui';

/**
 * Kayıt ekranı.
 *
 * VELİ ARTIK BURADA ÖĞRENCİ SEÇMEZ. Eskiden bu ekranda sistemdeki tüm
 * öğrencileri listeleyen bir açılır menü vardı ve veli istediğini seçip
 * doğrudan eşleşiyordu — yani herkes, herhangi bir öğrencinin velisi
 * olduğunu iddia edebiliyordu. Üstelik o liste giriş yapılmadan
 * okunduğu için `profiles` tablosu herkese açık kalmak zorundaydı.
 *
 * Yeni akış: veli önce boş bir hesap açar, sonra öğrencinin profilinden
 * aldığı tek kullanımlık kodu kendi panelinde kullanır ve öğrenci onaylar.
 * Bkz. src/lib/parentLink.js ve supabase/migration_parent_verification.sql
 */
export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('student');
  const [examStep, setExamStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Öğrenci kaydında sınav profili de baştan alınır; böylece yeni
  // öğrenciler için Anasayfa'daki anket kartı hiç çıkmaz.
  const [exam, setExam] = useState({
    grade: null,
    target_exam: '',
    is_exam_year: null,
    exam_year: null,
  });

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (loading) return;
    if (role === 'student' && !examStep) {
      setError('');
      setExamStep(true);
      return;
    }
    if (examStep && (!exam.grade || exam.is_exam_year === null || !exam.target_exam)) {
      setError('Sınıfını, sınav durumunu ve hedef sınavını seç.');
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    setLoading(true);
    setError('');

    // 1. Doğrudan Supabase Auth çağrısı (AuthContext engeline takılmadan options gidiyor)
    // `student_id` bilerek GÖNDERİLMİYOR: veli bağı yalnızca parent_links
    // tablosundan, öğrencinin onayıyla kurulur.
    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role
        }
      }
    });

    if (signUpError) {
      setExamStep(false);
      const messages = {
        user_already_exists: 'Bu e-posta adresi zaten kayıtlı. Giriş yapmayı dene.',
        weak_password: 'Şifren daha güçlü olmalı. Harf, sayı ve özel karakterleri birlikte kullan.',
        email_address_invalid: 'E-posta adresini kontrol et.',
        over_email_send_rate_limit: 'Çok fazla deneme yaptın. Biraz bekleyip tekrar dene.',
      };
      setError(messages[signUpError.code] || 'Hesabın oluşturulamadı. Bilgilerini kontrol edip tekrar dene.');
      setLoading(false);
      return;
    }

    // 2. Garanti Çözüm: Profiles tablosuna rolü ve öğrenci bağını doğrudan BİZ yazıyoruz
    const userId = authData?.user?.id;
    if (userId) {
      const base = {
        id: userId,
        full_name: fullName,
        role: role
      };

      const noExam = exam.target_exam === 'YOK';
      const examFields =
        role === 'student'
          ? {
              grade: exam.grade,
              target_exam: exam.target_exam,
              is_exam_year: exam.is_exam_year,
              exam_year: noExam
                ? null
                : (exam.exam_year ??
                  defaultExamYear(exam.grade, exam.target_exam, exam.is_exam_year)),
              exam_profile_updated_at: new Date().toISOString()
            }
          : {};

      let { error: profileError } = await supabase
        .from('profiles')
        .upsert({ ...base, ...examFields });

      // Sınav kolonları henüz eklenmemişse (göç çalıştırılmamışsa) kayıt
      // tümden başarısız olmasın: profili sınav alanları olmadan yaz.
      // Öğrenci bilgiyi Anasayfa'daki anket kartından tamamlar.
      if (profileError && isMissingColumnError(profileError)) {
        ({ error: profileError } = await supabase.from('profiles').upsert(base));
      }

      if (profileError) {
        setError('Profil kaydedilirken hata oluştu: ' + profileError.message);
        setLoading(false);
        return;
      }
    }

    setLoading(false);
    navigate('/');
  };

  const nextStep = role === 'student' && !examStep;

  function backToAccount() {
    setError('');
    setExamStep(false);
  }

  return (
    <AuthLayout
      title={examStep ? 'Sınav hedefin' : 'Hesabını oluştur'}
      alternate={!examStep && 'login'}
      footer={examStep && (
        <Button variant="link" disabled={loading} icon={ArrowLeft} onClick={backToAccount}>
          Hesap bilgilerine dön
        </Button>
      )}
    >
      {error && <Alert tone="danger" className="mb-4">{error}</Alert>}

      <form onSubmit={handleRegister} onChange={() => setError('')}>
        {examStep ? (
          <ExamProfileFields value={exam} onChange={setExam} />
        ) : (
          <>
            <fieldset className="access-role" data-role={role}>
              <legend className="sr-only">Hesap türü</legend>
              {[
                { value: 'student', label: 'Öğrenci' },
                { value: 'parent', label: 'Veli' },
              ].map(option => (
                <label key={option.value}>
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={role === option.value}
                    onChange={event => setRole(event.target.value)}
                    className="sr-only"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </fieldset>
            <Field label="Ad soyad">
              {({ id }) => (
                <Input
                  id={id}
                  type="text"
                  required
                  icon={User}
                  placeholder="Adın ve soyadın"
                  autoComplete="name"
                  value={fullName}
                  onChange={event => setFullName(event.target.value)}
                />
              )}
            </Field>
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
            <PasswordField newPassword value={password} onChange={event => setPassword(event.target.value)} />
            {role === 'parent' && (
              <p className="access-help">
                Kayıttan sonra öğrencinin profilinden alacağın kodu <strong>Öğrenci Doğrula</strong> alanına gir.
                Öğrenci onayladığında bağlantı kurulur.
              </p>
            )}
          </>
        )}

        <Button type="submit" size="lg" fullWidth loading={loading} iconRight={ArrowRight}>
          {loading ? 'Kaydın oluşturuluyor…' : nextStep ? 'Devam et' : 'Kayıt ol'}
        </Button>
      </form>
    </AuthLayout>
  );
}
