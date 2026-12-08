import { redirect } from 'next/navigation'
import { createClient } from '../../../../lib/supabase/server'
import Pagee from './pagee'

type PageProps = {
  params: Promise<{ id: string }>
}

const editableRoles = ['admin', 'gyokyaku', 'pointman']

export default async function Page({ params }: PageProps) {
  const { id } = await params

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/login?next=/next-preview/checkpoints/${id}`)
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  const role = profile?.role ?? 'viewer'

  if (!editableRoles.includes(role)) {
    redirect('/forbidden')
  }

  return <Pagee id={id} />
}


