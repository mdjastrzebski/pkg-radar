import { PackageInput } from './components/PackageInput';
import { PackageList } from './components/PackageList';
import { usePinnedPackages } from './hooks/use-pinned-packages';

export default function App() {
  const { packages, addPackage, removePackage } = usePinnedPackages();

  return (
    <div className="grain min-h-screen py-4 px-5 sm:py-10 sm:px-8 w-full">
      <div className="max-w-[100rem] mx-auto w-full">
        <header className="mb-8 sm:mb-10 animate-fade-in">
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight mb-2 sm:mb-3 text-text-primary leading-[1.05]">
            pkg
            <br />
            <span className="text-accent">radar</span>
          </h1>
          <p className="text-base sm:text-lg max-w-md text-text-secondary leading-relaxed">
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
