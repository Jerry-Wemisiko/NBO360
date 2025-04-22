import axios from 'axios';
import { Request, Response } from 'express';
import mongoose from 'mongoose';

// M-Pesa Auth
async function getMpesaToken() {
  const auth = Buffer.from(`${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`).toString('base64');
  const { data } = await axios.get('https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials', {
    headers: { Authorization: `Basic ${auth}` }
  });
  return data.access_token;
}

// QR Payment Processing
export async function processParkingPayment(req: Request, res: Response) {
  const token = await getMpesaToken();
  const { phone, amount, plateNumber } = req.body;
  
  const response = await axios.post(
    'https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
    {
      BusinessShortCode: '174379',
      Password: Buffer.from(`174379${process.env.MPESA_PASSKEY}${new Date().toISOString().split('T')[0].replace(/-/g, '')}`).toString('base64'),
      Timestamp: new Date().toISOString().split('T')[0].replace(/-/g, ''),
      TransactionType: 'CustomerPayBillOnline',
      Amount: amount,
      PartyA: phone,
      PartyB: '174379',
      PhoneNumber: phone,
      CallBackURL: 'https://nbo360.ke/api/parking/callback',
      AccountReference: `PARKING-${plateNumber}`,
      TransactionDesc: 'NBO360 Parking Payment'
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );

  res.json(response.data);
}