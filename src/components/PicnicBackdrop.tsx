import { cloudMarkup, sunMarkup, treeMarkup } from '../lib/pixelArt'

export function PicnicBackdrop() {
  return (
    <div className="picnic-backdrop" aria-hidden="true">
      <div className="backdrop-sun" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 12 8" shape-rendering="crispEdges">${sunMarkup()}</svg>` }} />
      <div className="backdrop-cloud cloud-a" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 14 5" shape-rendering="crispEdges">${cloudMarkup()}</svg>` }} />
      <div className="backdrop-cloud cloud-b" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 14 5" shape-rendering="crispEdges">${cloudMarkup()}</svg>` }} />
      <div className="backdrop-hill" />
      <div className="backdrop-tree tree-left" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 12 9" shape-rendering="crispEdges">${treeMarkup('oak')}</svg>` }} />
      <div className="backdrop-tree tree-right" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 12 9" shape-rendering="crispEdges">${treeMarkup('pine')}</svg>` }} />
      <div className="backdrop-grass" />
    </div>
  )
}
