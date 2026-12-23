import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ChatAssistant from '../components/ChatAssistant';
import { getAssistantReply } from '../utils/chatAssistant';

const products = [
  {
    _id: 'phone-1',
    name: 'iPhone 15 Pro',
    brand: 'Apple',
    category: 'electronics',
    description: 'A smartphone with a titanium design and advanced camera.',
    price: 999,
    stock: 12,
    rating: 4.7,
  },
  {
    _id: 'headphones-1',
    name: 'Wireless Headphones',
    brand: 'Sound Co',
    category: 'audio',
    description: 'Over-ear noise cancelling headphones.',
    price: 149,
    stock: 5,
    rating: 4.2,
  },
];

describe('getAssistantReply', () => {
  it('answers questions about the project technology stack', () => {
    const reply = getAssistantReply('What technologies is this project built with?', products);

    expect(reply.text).toContain('React');
    expect(reply.text).toContain('MongoDB');
    expect(reply.products).toHaveLength(0);
  });

  it('finds matching products so the chat can show their item details', () => {
    const reply = getAssistantReply('Tell me the price and stock for iPhone 15 Pro', products);

    expect(reply.products).toHaveLength(1);
    expect(reply.products[0]).toMatchObject({
      name: 'iPhone 15 Pro',
      price: 999,
      stock: 12,
      rating: 4.7,
    });
  });

  it('explains when the catalog is unavailable and has no matching products', () => {
    const reply = getAssistantReply('show me a camera', [], { catalogError: true });

    expect(reply.text).toContain('can’t reach the product catalog');
    expect(reply.products).toHaveLength(0);
  });

  it('lets a shopper ask about an item and open its details page', async () => {
    render(
      <MemoryRouter>
        <ChatAssistant products={products} catalogLoading={false} catalogError={false} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open chat assistant' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Message the store assistant' }), {
      target: { value: 'iPhone 15 Pro' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(await screen.findAllByText('iPhone 15 Pro')).toHaveLength(2);
    expect(screen.getByText('$999.00')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View item details' })).toHaveAttribute('href', '/product/phone-1');
  });
});
