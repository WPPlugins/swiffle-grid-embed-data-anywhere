export default function getSourceTraits(postsSource) {
  return wp.hooks.applyFilters('swiffle.sourceTraits', {
    supportsPageFilter: postsSource.includes('category'),
    hasComments: postsSource === 'category',
    hidesFlowTitle: false,
    excludedCardClickOptions: []
  }, postsSource);
}