// src/lib/i18n.ts
export type Locale = 'en' | 'ru' | 'ka' | 'tr' | 'kz';

export const SUPPORTED_LOCALES: Locale[] = ['en', 'ru', 'ka', 'tr', 'kz'];

export function normalizeLocale(v: unknown): Locale {
  const s = String(v || 'en');
  if (s === 'ru' || s === 'ka' || s === 'tr' || s === 'en' || s === 'kz') return s;
  return 'en';
}

export const authI18n: Record<
  Locale,
  {
    loginTitle: string;
    registerTitle: string;

    email: string;
    password: string;

    signIn: string;
    signingIn: string;

    createAccount: string;
    creating: string;

    noAccount: string;
    haveAccount: string;

    goRegister: string;
    goLogin: string;

    successLogin: string;
    successRegister: string;
  }
> = {
  en: {
    loginTitle: 'Sign in to GeoCargo',
    registerTitle: 'Create your GeoCargo account',
    email: 'Email address',
    password: 'Password',
    signIn: 'Sign in',
    signingIn: 'Signing in...',
    createAccount: 'Register',
    creating: 'Registering...',
    noAccount: "Don't have an account?",
    haveAccount: 'Already have an account?',
    goRegister: 'Register',
    goLogin: 'Sign in',
    successLogin: 'Logged in!',
    successRegister: 'Registration successful. Check your email if confirmation is enabled.',
  },
  ru: {
    loginTitle: 'Вход в GeoCargo',
    registerTitle: 'Создать аккаунт GeoCargo',
    email: 'Email',
    password: 'Пароль',
    signIn: 'Войти',
    signingIn: 'Входим...',
    createAccount: 'Зарегистрироваться',
    creating: 'Регистрируем...',
    noAccount: 'Нет аккаунта?',
    haveAccount: 'Уже есть аккаунт?',
    goRegister: 'Регистрация',
    goLogin: 'Войти',
    successLogin: 'Успешный вход!',
    successRegister: 'Регистрация успешна. Проверьте email, если включено подтверждение.',
  },
  ka: {
    loginTitle: 'GeoCargo-ში შესვლა',
    registerTitle: 'GeoCargo ანგარიშის შექმნა',
    email: 'ელფოსტა',
    password: 'პაროლი',
    signIn: 'შესვლა',
    signingIn: 'შესვლა...',
    createAccount: 'რეგისტრაცია',
    creating: 'რეგისტრირდება...',
    noAccount: 'არ გაქვს ანგარიში?',
    haveAccount: 'უკვე გაქვს ანგარიში?',
    goRegister: 'რეგისტრაცია',
    goLogin: 'შესვლა',
    successLogin: 'შესვლა წარმატებულია!',
    successRegister: 'რეგისტრაცია წარმატებულია. გადაამოწმე ელფოსტა, თუ დადასტურება ჩართულია.',
  },
  tr: {
    loginTitle: "GeoCargo'ya giriÅŸ yap",
    registerTitle: "GeoCargo hesabÄ± oluÅŸtur",
    email: 'E-posta',
    password: 'Åžifre',
    signIn: 'GiriÅŸ',
    signingIn: 'GiriÅŸ yapÄ±lÄ±yor...',
    createAccount: 'KayÄ±t ol',
    creating: 'Kaydediliyor...',
    noAccount: 'HesabÄ±n yok mu?',
    haveAccount: 'Zaten hesabÄ±n var mÄ±?',
    goRegister: 'KayÄ±t ol',
    goLogin: 'GiriÅŸ',
    successLogin: 'GiriÅŸ baÅŸarÄ±lÄ±!',
    successRegister: 'KayÄ±t baÅŸarÄ±lÄ±. Onay aÃ§Ä±ksa e-postanÄ± kontrol et.',
  },
  kz: {
    loginTitle: 'GeoCargo жүйесіне кіріңіз',
    registerTitle: 'GeoCargo аккаунтын тіркеу',
    email: 'Email',
    password: 'Құпиясөз',
    signIn: 'Кіру',
    signingIn: 'Кіріп жатыр...',
    createAccount: 'Тіркелу',
    creating: 'Тіркелуде...',
    noAccount: 'Аккаунт жоқ па?',
    haveAccount: 'Аккаунтыңыз бар ма?',
    goRegister: 'Тіркелу',
    goLogin: 'Кіру',
    successLogin: 'Сәтті кірдіңіз!',
    successRegister: 'Тіркелу сәтті. Егер растау қосулы болса, поштаңызды тексеріңіз.',
  },
};

