import { useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { I18nextProvider, useTranslation } from 'react-i18next'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/toaster'
import i18n from '@/i18n'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 2,
    },
  },
})

function LanguageFontSync() {
  const { i18n: instance } = useTranslation()

  useEffect(() => {
    const html = document.documentElement
    html.setAttribute('lang', instance.language)
    html.classList.toggle('lang-bn', instance.language === 'bn')
  }, [instance.language])

  return null
}

export function Providers({ children }) {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={i18n}>
          <LanguageFontSync />
          <TooltipProvider delayDuration={300}>
            {children}
            <Toaster />
          </TooltipProvider>
        </I18nextProvider>
      </QueryClientProvider>
    </BrowserRouter>
  )
}
