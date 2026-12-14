import { useEffect, useState } from 'react'
import { initialRouteFromUrl, type Route } from './app/routes'
import { requestPersistentStorage } from './lib/db/backup'
import { ExpenseFormScreen } from './features/expense/ExpenseFormScreen'
import { HomeScreen } from './features/expense/HomeScreen'
import { ScanScreen } from './features/scan/ScanScreen'
import { SettingsScreen } from './features/settings/SettingsScreen'
import { TransferScreen } from './features/transfer/TransferScreen'

export default function App() {
  const [route, setRoute] = useState<Route>(() => initialRouteFromUrl(new URL(window.location.href)))

  useEffect(() => {
    // Bỏ "?action=scan" khỏi thanh địa chỉ để tải lại trang không mở lại camera.
    if (window.location.search) window.history.replaceState(null, '', window.location.pathname)
    void requestPersistentStorage()
  }, [])

  switch (route.name) {
    case 'home':
      return <HomeScreen navigate={setRoute} />
    case 'scan':
      return <ScanScreen navigate={setRoute} />
    case 'expense-form':
      return <ExpenseFormScreen draft={route.draft} navigate={setRoute} />
    case 'transfer':
      return <TransferScreen expenseId={route.expenseId} navigate={setRoute} />
    case 'settings':
      return <SettingsScreen navigate={setRoute} />
  }
}
