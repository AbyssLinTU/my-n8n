import Canvas from "../canvas/Canvas";
import { TanstackQueryProvider } from "../provider/TanstackQuery";

export default function HomePage() {
  return (
    <TanstackQueryProvider>
      <Canvas />
    </TanstackQueryProvider>
  );
}
