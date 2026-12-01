import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Review, ReviewService } from '../../services/review.service';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, CardModule, InputTextModule, TagModule, TextareaModule],
  templateUrl: './reviews.html',
  styleUrl: './reviews.css',
})
export class Reviews {
  reviews: Review[] = [];
  reviewsLoading = true;
  showReviewForm = false;
  reviewSubmitting = false;
  reviewMessage = '';

  newReview = { name: '', company: '', rating: 5, message: '' };

  get averageRating(): number {
    if (this.reviews.length === 0) {
      return 0;
    }

    return this.reviews.reduce((total, review) => total + review.rating, 0) / this.reviews.length;
  }

  getStarFill(rating: number, star: number): string {
    const fill = Math.max(0, Math.min(1, rating - star + 1));
    return `${fill * 100}%`;
  }

  getInitials(name: string): string {
    return name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  constructor(private reviewService: ReviewService, private cdr: ChangeDetectorRef) {
    this.loadReviews();
  }

  openReviewForm(): void {
    this.showReviewForm = true;
    setTimeout(() => document.getElementById('review-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  closeReviewForm(): void {
    this.showReviewForm = false;
  }

  async loadReviews(): Promise<void> {
    this.reviewsLoading = true;
    try {
      this.reviews = await this.reviewService.getApprovedReviews();
    } catch (error) {
      console.error('Failed to load reviews:', error);
      this.reviews = [];
    } finally {
      this.reviewsLoading = false;
      this.cdr.markForCheck();
    }
  }

  async submitReview(): Promise<void> {
    this.reviewSubmitting = true;
    this.reviewMessage = '';
    try {
      await this.reviewService.submitReview(this.newReview);
      this.reviewMessage = 'Thank you! Your review has been submitted for approval.';
      this.newReview = { name: '', company: '', rating: 5, message: '' };
      this.showReviewForm = false;
    } catch (error) {
      console.error('Review submission failed', error);
      this.reviewMessage = 'Unable to submit your review. Please try again.';
    } finally {
      this.reviewSubmitting = false;
      this.cdr.markForCheck();
    }
  }
}
