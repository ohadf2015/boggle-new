import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RelatedArticles } from '../RelatedArticles';

const card = (slug: string, title: string) => ({ slug, title, excerpt: '', readTime: '8 min read', category: 'Trends', image: '' });

describe('RelatedArticles', () => {
  it('the Boggle alternatives article links to the new word games article', () => {
    render(
      <RelatedArticles
        currentSlug="best-boggle-alternatives-2026"
        locale="en"
        heading="You Might Also Like"
        articles={[card('most-popular-word-games-2026', 'New and Popular Word Games of 2026')]}
      />,
    );
    expect(screen.getByRole('link', { name: /New and Popular Word Games of 2026/ })).toHaveAttribute('href', '/en/blog/most-popular-word-games-2026');
  });
});
