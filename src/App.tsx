import { useEffect, useState } from 'react'
import { initialRouteFromUrl, isTabRoute, type Route } from './app/routes'
import { TabBar } from './app/TabBar'
import { requestPersistentStorage } from './lib/db/backup'
import { ExpenseFormScreen } from './features/expense/ExpenseFormScreen'
import { HistoryScreen } from './features/expense/HistoryScreen'
import { HomeScreen } from './features/expense/HomeScreen'
import { ReportsScreen } from './features/reports/ReportsScreen'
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

  // Đổi màn thì về đầu trang, tránh mở màn mới ở giữa chừng do vị trí cuộn của màn trước.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])

  return (
    <>
      <CurrentScreen route={route} navigate={setRoute} />
      {isTabRoute(route) && <TabBar active={route.name} navigate={setRoute} />}
    </>
  )
}

function CurrentScreen({ route, navigate }: { route: Route; navigate: (route: Route) => void }) {
  switch (route.name) {
    case 'home':
      return <HomeScreen navigate={navigate} />
    case 'history':
      return <HistoryScreen navigate={navigate} />
    case 'reports':
      return <ReportsScreen />
    case 'scan':
      return <ScanScreen navigate={navigate} />
    case 'expense-form':
      return <ExpenseFormScreen draft={route.draft} navigate={navigate} />
    case 'transfer':
      return <TransferScreen expenseId={route.expenseId} navigate={navigate} />
    case 'settings':
      return <SettingsScreen />
  }
}
