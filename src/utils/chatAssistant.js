const stopWords = new Set([
  'a',
  'about',
  'an',
  'and',
  'are',
  'can',
  'details',
  'do',
  'find',
  'for',
  'have',
  'i',
  'is',
  'item',
  'me',
  'of',
  'please',
  'product',
  'search',
  'show',
  'tell',
  'the',
  'this',
  'to',
  'what',
  'where',
  'which',
  'with',
  'you',
]);

const tokenize = value =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(token => token && !stopWords.has(token));

const getProjectAnswer = query => {
  if (/\b(technology|technologies|stack|framework|built|codebase|developed)\b/.test(query)) {
    return 'Power Gurus is a MERN e-commerce app: React on the frontend, Node.js and Express on the backend, and MongoDB with Mongoose for data. The interface uses Material UI and React Router; the API supports JWT authentication.';
  }

  if (/\b(recommend|recommendation|recommendations|similar|suggestions)\b/.test(query)) {
    return 'The store supports product recommendations and similar-item suggestions. It can use vector search integrations, with fallback recommendations when a vector service is unavailable.';
  }

  if (/\b(checkout|payment|payments|pay|credit card|order)\b/.test(query)) {
    return 'Checkout validates order and payment-form details and demonstrates order processing. This demo does not charge a real payment card.';
  }

  if (/\b(shipping|delivery|return|returns|refund)\b/.test(query)) {
    return 'You can find the storeâ€™s shipping and returns information on the Shipping & Returns page.';
  }

  if (/\b(login|log in|register|sign in|account|password|authentication|auth)\b/.test(query)) {
    return 'The app includes registration, login, JWT-based authentication, and password recovery flows.';
  }

  if (/\b(search|find|filter)\b/.test(query)) {
    return 'Use the search box or ask me for an item by name, brand, category, or description. I search the products currently loaded in the store.';
  }

  if (/\b(project|website|application|app|features|feature|about)\b/.test(query)) {
    return 'Power Gurus is an online electronics store. You can browse and search products, view item details, manage a cart, try the demo checkout, create an account, and explore product recommendations.';
  }

  return null;
};

const scoreProduct = (product, tokens, normalizedQuery) => {
  const name = String(product?.name || '').toLowerCase();
  const brand = String(product?.brand || '').toLowerCase();
  const category = String(product?.category || '').toLowerCase();
  const description = String(product?.description || '').toLowerCase();
  const searchableText = `${name} ${brand} ${category} ${description}`;

  if (!searchableText.trim()) return 0;

  let score = normalizedQuery && searchableText.includes(normalizedQuery) ? 20 : 0;
  for (const token of tokens) {
    if (name.includes(token)) score += 6;
    else if (brand.includes(token)) score += 4;
    else if (category.includes(token)) score += 3;
    else if (description.includes(token)) score += 1;
  }

  return score;
};

export function getAssistantReply(message, products = [], { catalogLoading = false, catalogError = false } = {}) {
  const normalizedQuery = String(message || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  const projectAnswer = getProjectAnswer(normalizedQuery);
  if (projectAnswer) {
    return { text: projectAnswer, products: [] };
  }

  const tokens = tokenize(normalizedQuery);
  const matches = Array.isArray(products)
    ? products
        .map(product => ({ product, score: scoreProduct(product, tokens, normalizedQuery) }))
        .filter(result => result.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(result => result.product)
    : [];

  if (matches.length) {
    return {
      text: matches.length === 1 ? 'Here are the details I found for this item:' : 'Here are the closest items I found:',
      products: matches,
    };
  }

  if (catalogLoading) {
    return { text: 'The product catalog is still loading. Please try your item search again in a moment.', products: [] };
  }

  if (catalogError) {
    return { text: 'I canâ€™t reach the product catalog right now. You can still ask me about the project, or try your item search again later.', products: [] };
  }

  return {
    text: 'I can answer questions about the store and project, or help find products. Try a product name, brand, or category, or ask about the tech stack, checkout, or recommendations.',
    products: [],
  };
}
