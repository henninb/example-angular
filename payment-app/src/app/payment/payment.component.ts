import { Component } from '@angular/core';
import { environment } from '../../environments/environment';

declare global {
  interface Window { Stripe: any }
}

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss']
})
export class PaymentComponent {
  amount = 500; // cents, default $5.00
  loading = false;
  message = '';

  async pay() {
    this.loading = true;
    this.message = '';
    try {
      const res = await fetch(`${environment.apiBaseUrl}/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: this.amount })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to create session');

      const stripe = (window as any).Stripe(environment.stripePublishableKey);
      const { error } = await stripe.redirectToCheckout({ sessionId: data.id });
      if (error) this.message = error.message;
    } catch (err: any) {
      this.message = err?.message || 'Something went wrong';
    } finally {
      this.loading = false;
    }
  }
}

