import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en/common.json'
import bn from './bn/common.json'

i18n.use(initReactI18next).init({
  resources: {
    en: { common: en },
    bn: { common: bn },
  },
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  ns: ['common'],
  interpolation: { escapeValue: false },
})

export default i18n
