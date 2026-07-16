import { HeroSection } from '@/components/home/HeroSection'
import { NewDatasets } from '@/components/home/NewDatasets'
import { DataCatalog } from '@/components/home/DataCatalog'
import { DataAlliance } from '@/components/home/DataAlliance'

export function MainPage() {
  return (
    <div>
      <HeroSection />
      <NewDatasets />
      <DataCatalog />
      <DataAlliance />
    </div>
  )
}
