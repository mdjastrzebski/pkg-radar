import { PackageInput } from './components/PackageInput';
import { PackageList } from './components/PackageList';
import { usePinnedPackages } from './hooks/use-pinned-packages';

export default function App() {
  const { packages, addPackage, removePackage } = usePinnedPackages();

  return (
    <div className="grain min-h-screen pt-3 pb-4 px-5 sm:pt-5 sm:pb-10 sm:px-8 w-full">
      <div className="max-w-[100rem] mx-auto w-full">
        <header className="mb-6 sm:mb-8 animate-fade-in">
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight mb-1 text-text-primary leading-tight">
            pkg <span className="text-accent">radar</span>
          </h1>
          <p className="text-base text-text-secondary">
            Latest versions of your favorite packages.
          </p>
        </header>

        <div
          className="relative z-10 mb-8 animate-fade-slide-in"
          style={{ animationDelay: '0.1s' }}
        >
          <PackageInput onAdd={addPackage} />
        </div>

        <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <PackageList packages={packages} onRemove={removePackage} />
        </div>
      </div>
    </div>
  );
}
