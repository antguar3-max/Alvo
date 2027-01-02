import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';

export function FuelPage() {
  return (
    <>
      <header className="page-header">
        <h1>Fuel</h1>
      </header>
      <section className="card stack">
        <h2>Scan your food</h2>
        <p>Point the camera at a barcode to see its calories, protein, carbs and fat.</p>
        <p className="muted">This is a first test of the scanner. Nothing is saved yet.</p>
        <div>
          <ButtonLink variant="primary" to={paths.scanFood}>
            Scan a barcode
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
