'use client';

import { useState } from 'react';
import BoostBadge from './BoostBadge';
import PremiumBadge from './PremiumBadge';
import RatingStars from './RatingStars';
import type { DriverRating, DriverRow, LoadRow } from './types';

type ListingCardProps =
  | {
      kind: 'load';
      item: LoadRow;
      isOwner: boolean;
      isPremiumOwner: boolean;
      isBoosted: boolean;
      showPhone: boolean;
      onBoost: (hours: 24 | 72) => Promise<void>;
      isBoosting: boolean;
      showMapPreview?: boolean;
    }
  | {
      kind: 'driver';
      item: DriverRow;
      isOwner: boolean;
      isPremiumOwner: boolean;
      isBoosted: boolean;
      showPhone: boolean;
      rating: DriverRating;
      canReview: boolean;
      onSubmitReview: (rating: number, comment: string) => Promise<void>;
      onBoost: (hours: 24 | 72) => Promise<void>;
      isBoosting: boolean;
      isReviewing: boolean;
      showMapPreview?: boolean;
    };

function onlyDigits(value: string | null | undefined): string {
  if (!value) return '';
  return value.replace(/[^\d]/g, '');
}

function normalizeTelegram(value: string | null | undefined): string {
  if (!value) return '';
  return value.replace(/^@/, '').trim();
}

function formatDate(value: string | null | undefined): string {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString();
}

export default function ListingCard(props: ListingCardProps) {
  const [showRateForm, setShowRateForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const isDriver = props.kind === 'driver';
  const phone = props.item.phone;
  const whatsapp = onlyDigits(
    props.item.whatsapp_phone && props.item.whatsapp_phone.trim().length > 0
      ? props.item.whatsapp_phone
      : props.item.phone,
  );
  const telegram = normalizeTelegram(props.item.telegram_username);

  const titleFrom = isDriver ? props.item.base_city : props.item.from_city;
  const titleTo = isDriver ? 'Available' : props.item.to_city;
  const dateText = isDriver ? props.item.availability_date : props.item.pickup_date;
  const sizeValue = isDriver ? props.item.capacity_tons : props.item.weight;

  return (
    <article
      className={`rounded-3xl border p-4 ${
        props.isPremiumOwner
          ? 'border-sky-300 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/30'
          : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'
      }`}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            {titleFrom} {isDriver ? '' : '→'} {titleTo}
          </h3>
          <p className="mt-1 text-lg text-gray-700 dark:text-gray-300">
            {isDriver ? 'Available date' : 'Pickup date'}: {formatDate(dateText)}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {props.isBoosted ? <BoostBadge /> : null}
          {props.isPremiumOwner ? <PremiumBadge /> : null}
        </div>
      </header>

      <div className="mt-3 grid gap-2 text-base text-gray-800 dark:text-gray-200">
        <p>{isDriver ? 'Capacity' : 'Weight'}: {sizeValue || 'N/A'}</p>
        {!isDriver && props.item.price ? <p>Price: {props.item.price}</p> : null}
        <p>Trailer: {props.item.trailer_type || 'Any'}</p>
        {props.item.comment ? <p>Comment: {props.item.comment}</p> : null}
      </div>

      {props.showMapPreview ? (
        <div className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-400">
          Map preview (placeholder)
        </div>
      ) : null}

      {isDriver ? (
        <div className="mt-4 flex items-center gap-2">
          <RatingStars value={props.rating.average} />
          <span className="text-sm text-gray-600 dark:text-gray-300">
            {props.rating.average.toFixed(1)} ({props.rating.count} reviews)
          </span>
        </div>
      ) : null}

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {props.showPhone ? (
          <a
            href={`tel:${phone}`}
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-gray-900 px-4 text-lg font-medium text-white dark:bg-gray-100 dark:text-gray-900"
          >
            Call
          </a>
        ) : (
          <span className="inline-flex h-12 items-center justify-center rounded-2xl bg-gray-200 px-4 text-base font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            Premium to view phone
          </span>
        )}
        <a
          href={whatsapp ? `https://wa.me/${whatsapp}` : '#'}
          target="_blank"
          rel="noreferrer"
          className={`inline-flex h-12 items-center justify-center rounded-2xl px-4 text-lg font-medium ${
            whatsapp
              ? 'bg-emerald-600 text-white'
              : 'pointer-events-none bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
          }`}
        >
          WhatsApp
        </a>
        <a
          href={telegram ? `https://t.me/${telegram}` : '#'}
          target="_blank"
          rel="noreferrer"
          className={`inline-flex h-12 items-center justify-center rounded-2xl px-4 text-lg font-medium ${
            telegram
              ? 'bg-sky-600 text-white'
              : 'pointer-events-none bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
          }`}
        >
          Telegram
        </a>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {props.isOwner ? (
          <>
            <button
              type="button"
              onClick={() => props.onBoost(24)}
              disabled={props.isBoosting}
              className="rounded-2xl border border-amber-300 px-4 py-2 text-base font-medium text-amber-800 disabled:opacity-60 dark:border-amber-700 dark:text-amber-200"
            >
              Boost 24h
            </button>
            <button
              type="button"
              onClick={() => props.onBoost(72)}
              disabled={props.isBoosting}
              className="rounded-2xl border border-amber-300 px-4 py-2 text-base font-medium text-amber-800 disabled:opacity-60 dark:border-amber-700 dark:text-amber-200"
            >
              Boost 72h
            </button>
          </>
        ) : null}
        {isDriver && props.canReview ? (
          <button
            type="button"
            onClick={() => setShowRateForm((value) => !value)}
            className="rounded-2xl border border-gray-300 px-4 py-2 text-base font-medium text-gray-800 dark:border-gray-700 dark:text-gray-200"
          >
            {showRateForm ? 'Cancel review' : 'Rate driver'}
          </button>
        ) : null}
      </div>

      {isDriver && showRateForm ? (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            await props.onSubmitReview(reviewRating, reviewComment);
            setShowRateForm(false);
            setReviewComment('');
            setReviewRating(5);
          }}
          className="mt-4 rounded-2xl border border-gray-200 p-3 dark:border-gray-800"
        >
          <p className="mb-2 text-sm text-gray-700 dark:text-gray-300">Your rating</p>
          <RatingStars value={reviewRating} onChange={setReviewRating} size="md" />
          <textarea
            value={reviewComment}
            onChange={(event) => setReviewComment(event.target.value)}
            placeholder="Short comment"
            rows={3}
            className="mt-3 w-full rounded-2xl border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100"
          />
          <button
            type="submit"
            disabled={props.isReviewing}
            className="mt-3 inline-flex h-11 items-center justify-center rounded-2xl bg-gray-900 px-4 text-base font-medium text-white disabled:opacity-60 dark:bg-gray-100 dark:text-gray-900"
          >
            {props.isReviewing ? 'Saving...' : 'Submit review'}
          </button>
        </form>
      ) : null}
    </article>
  );
}
