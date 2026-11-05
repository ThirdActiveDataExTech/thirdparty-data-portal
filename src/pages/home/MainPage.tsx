import { HeroSection } from '@/components/home/HeroSection'
import { NewDatasets } from '@/components/home/NewDatasets'
import { DataCatalog } from '@/components/home/DataCatalog'
import { DataAlliance } from '@/components/home/DataAlliance'
import { MyWidgets, NoticeStrip, TypeStrip } from '@/components/home/MainWidgets'

export function MainPage() {
  return (
    <div>
      <HeroSection />
      <TypeStrip />
      <NoticeStrip />
      <NewDatasets />
      <MyWidgets />
      <DataCatalog />
      <DataAlliance />
    </div>
  )
}
