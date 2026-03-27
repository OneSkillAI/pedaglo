import { useNavigate } from 'react-router-dom'
import { Home, ArrowLeft, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-card-enter">
      <div className="h-20 w-20 rounded-2xl bg-primary/8 flex items-center justify-center mb-6">
        <span className="text-4xl font-bold text-primary tracking-tight">404</span>
      </div>
      <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground mb-2">Page not found</h1>
      <p className="text-[15px] text-muted-foreground mb-8">The page you're looking for doesn't exist or has been moved.</p>
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
        <Button onClick={() => navigate('/')}>
          <Home className="h-4 w-4 mr-2" />
          Dashboard
        </Button>
      </div>
    </div>
  )
}
