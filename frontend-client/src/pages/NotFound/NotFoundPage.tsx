import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4 py-16 sm:py-24 bg-background transition-colors duration-200">
      <div className="max-w-lg w-full text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-primary font-sans mb-3">
          404
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-text-main font-light mb-4">
          Page Not Found
        </h1>
        <p className="text-sm sm:text-base text-text-secondary font-sans leading-relaxed mb-8">
          The page you are looking for may have been moved, removed, or does not exist.
          Let us guide you back to our curated collections.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3 rounded-sm bg-primary text-white text-xs uppercase tracking-[0.2em] font-sans font-medium hover:bg-primary/90 transition-colors"
          >
            Back to Home
          </Link>
          <Link
            to="/shop"
            className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3 rounded-sm border border-border bg-surface text-text-main text-xs uppercase tracking-[0.2em] font-sans font-medium hover:border-primary hover:text-primary transition-colors"
          >
            Explore Collection
          </Link>
        </div>
      </div>
    </section>
  );
};

