import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import * as QRCode from 'qrcode';

@Component({
  selector: 'app-qr-code',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './qr-code.html',
  styleUrl: './qr-code.css',
})
export class QrCodeComponent implements OnChanges {
  @Input() huntTitle = 'Quest';
  @Input() huntUrl = '';

  qrImage = '';
  loading = false;
  errorMessage = '';

  constructor(private readonly cdr: ChangeDetectorRef) {}

  async ngOnChanges(changes: SimpleChanges): Promise<void> {
    if (changes['huntUrl']) {
      await this.generateQrCode();
    }
  }

  async generateQrCode(): Promise<void> {
    this.qrImage = '';
    this.errorMessage = '';

    const url = this.huntUrl?.trim();

    if (!url) {
      this.loading = false;
      this.errorMessage = 'No hunt URL was provided.';
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    try {
      console.log('Generating QR for:', url);

      this.qrImage = await QRCode.toDataURL(url, {
        width: 280,
        margin: 2,
        errorCorrectionLevel: 'M',
      });

      console.log('QR generated successfully');
    } catch (error) {
      console.error('QR generation failed:', error);
      this.errorMessage = 'Could not generate the QR code. Please try again.';
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }
}