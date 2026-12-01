import { Heart } from 'lucide-react'
import { useShop } from '@/context/ShopContext'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { EmptyState } from '@/components/ui/States'
import { ProductGrid } from '@/components/product/ProductCard'

export default function Wishlist() {
  const { wishlist } = useShop()
  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />
      <div className="mt-9 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Saved for later</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">Your wishlist</h1>
        </div>
        <p className="text-sm text-muted">{wishlist.length} saved {wishlist.length === 1 ? 'piece' : 'pieces'}</p>
      </div>
      <div className="mt-12">
        {wishlist.length ? (
          <ProductGrid
            products={wishlist}
            empty={<EmptyState icon={Heart} title="Nothing saved yet" description="Tap the heart on any product to keep it here for later." actionLabel="Start exploring" actionTo="/shop" />}
          />
        ) : (
          <EmptyState
            icon={Heart}
            title="A collection of your favourites"
            description="Save the pieces you love and return to them whenever you are ready."
            actionLabel="Explore the collection"
            actionTo="/shop"
          />
        )}
      </div>
    </div>
  )
}
