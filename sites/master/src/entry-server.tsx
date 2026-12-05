import { renderToString } from 'react-dom/server';
import { App } from './App';
import type { MasterData, MasterRoute } from './types';

export function render(data: MasterData, route: MasterRoute, renderedDay: string) {
  return renderToString(<App data={data} route={route} renderedDay={renderedDay} />);
}
