import { ThemedLayout, ThemedTitle } from '@refinedev/antd'
import React from 'react'
import { Header } from './header'
import { title } from 'process'

const Layout = ({children}: React.PropsWithChildren) => {
  return (
   <ThemedLayout
    Header={Header}
    Title={(titleProps) => <ThemedTitle {...titleProps} text="Washroom Odour Detection"/>}
   >
    {children}
   </ThemedLayout>
  )
}

export default Layout