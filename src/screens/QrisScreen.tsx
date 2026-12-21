import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  Coffee,
  Download,
  Flashlight,
  Image as ImageIcon,
  Nfc,
  QrCode,
  RefreshCw,
  ScanLine,
  Store,
  SwitchCamera,
  TrainFront,
  Utensils,
} from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { AccountSelector, QrisWordmark, StatusBar } from '../components/BrimoBrand';
import { Account } from '../types/brimo';
import { formatNumber, formatRupiahSpace } from '../utils/format';
import {
  buildPersonalQrisPayload,
  ParsedQrMerchant,
  parseScannedQr,
} from '../utils/qris';

type QrisMode = 'scan' | 'show' | 'tap';
type CameraStatus = 'starting' | 'active' | 'denied' | 'insecure' | 'unavailable';

const DEMO_MERCHANTS: Array<ParsedQrMerchant & { icon: React.ReactNode }> = [
  {
    id: 'm-kopi',
    name: 'KOPI KENANGAN DETOS',
    city: 'DEPOK',
    nmid: 'ID102400891234',
    amount: 28000,
    rawPayload: buildPersonalQrisPayload({ name: 'KOPI KENANGAN DETOS', city: 'DEPOK', amount: 28000 }),
    isEmvQris: true,
    source: 'demo',
    icon: <Coffee className="w-3.5 h-3.5" />,
  },
  {
    id: 'm-indo',
    name: 'INDOMARET MARGONDA',
    city: 'DEPOK',
    nmid: 'ID102400112945',
    amount: 45500,
    rawPayload: buildPersonalQrisPayload({ name: 'INDOMARET MARGONDA', city: 'DEPOK', amount: 45500 }),
    isEmvQris: true,
    source: 'demo',
    icon: <Store className="w-3.5 h-3.5" />,
  },
  {
    id: 'm-kantin',
    name: 'KANTIN KAMPUS DIGITAL',
    city: 'JAKARTA SELATAN',
    nmid: 'ID102400665120',
    amount: 18000,
    rawPayload: buildPersonalQrisPayload({ name: 'KANTIN KAMPUS DIGITAL', city: 'JAKARTA SELATAN', amount: 18000 }),
    isEmvQris: true,
    source: 'demo',
    icon: <Utensils className="w-3.5 h-3.5" />,
  },
  {
    id: 'm-bebas',
    name: 'MERCHANT QRIS STATIS',
    city: 'JAKARTA',
    nmid: 'ID102400991002',
    amount: null,
    rawPayload: buildPersonalQrisPayload({ name: 'MERCHANT QRIS STATIS', city: 'JAKARTA' }),
    isEmvQris: true,
    source: 'demo',
    icon: <QrCode className="w-3.5 h-3.5" />,
  },
];

export const QrisScreen: React.FC = () => {
  const {
    user,
    primaryAccount,
    requestPinAndExecute,
    creditIncomingFunds,
    showToast,
  } = useBrimo();

  const [mode, setMode] = useState<QrisMode>('scan');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('starting');
  const [cameraErrorDetail, setCameraErrorDetail] = useState('');
  const [flashOn, setFlashOn] = useState(false);
  const [cameraRetrySeed, setCameraRetrySeed] = useState(0);

  const [lockedMerchant, setLockedMerchant] = useState<ParsedQrMerchant | null>(null);
  const [selectedMerchant, setSelectedMerchant] = useState<ParsedQrMerchant | null>(null);
  const [amountInput, setAmountInput] = useState('');
  const [sourceAcc, setSourceAcc] = useState<Account>(primaryAccount);
  const [nfcTapping, setNfcTapping] = useState(false);

  // Personal QR state (real scannable QRIS!)
  const [personalQrNominal, setPersonalQrNominal] = useState('');
  const [personalQrDataUrl, setPersonalQrDataUrl] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lockGuardRef = useRef(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setFlashOn(false);
  }, []);

  const triggerDetectedMerchant = useCallback(
    (merchant: ParsedQrMerchant) => {
      if (lockGuardRef.current) return;
      lockGuardRef.current = true;

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(60);
        } catch {
          // ignore unsupported vibration
        }
      }

      setLockedMerchant(merchant);
      stopCamera();

      setTimeout(() => {
        setLockedMerchant(null);
        setSelectedMerchant(merchant);
        setAmountInput(merchant.amount ? String(merchant.amount) : '');
        lockGuardRef.current = false;
      }, 520);
    },
    [stopCamera]
  );

  // Start real camera & live jsQR scanning loop when in Scan mode
  useEffect(() => {
    if (mode !== 'scan' || selectedMerchant || lockedMerchant) {
      stopCamera();
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let lastScanTs = 0;

    const startCameraAndScan = async () => {
      if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        setCameraStatus('insecure');
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraStatus('unavailable');
        setCameraErrorDetail('Browser tidak mendukung akses kamera.');
        return;
      }

      setCameraStatus('starting');
      setCameraErrorDetail('');

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: facingMode },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch {
          // Fallback to any available camera (e.g., laptop front webcam)
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          video.setAttribute('playsinline', 'true');
          await video.play();
        }

        if (cancelled) return;
        setCameraStatus('active');

        const scanLoop = (ts: number) => {
          if (cancelled || lockGuardRef.current) return;

          if (ts - lastScanTs >= 110 && videoRef.current && canvasRef.current) {
            lastScanTs = ts;
            const v = videoRef.current;
            const c = canvasRef.current;
            if (v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0) {
              // Scale down slightly for fast real-time decoding
              const maxDim = 640;
              const scale = Math.min(1, maxDim / Math.max(v.videoWidth, v.videoHeight));
              const w = Math.floor(v.videoWidth * scale);
              const h = Math.floor(v.videoHeight * scale);
              if (c.width !== w || c.height !== h) {
                c.width = w;
                c.height = h;
              }
              const ctx = c.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(v, 0, 0, w, h);
                const imgData = ctx.getImageData(0, 0, w, h);
                const decoded = jsQR(imgData.data, w, h, {
                  inversionAttempts: 'attemptBoth',
                });
                if (decoded && decoded.data) {
                  const parsed = parseScannedQr(decoded.data, 'camera');
                  triggerDetectedMerchant(parsed);
                  return;
                }
              }
            }
          }

          rafId = requestAnimationFrame(scanLoop);
        };

        rafId = requestAnimationFrame(scanLoop);
      } catch (err) {
        if (cancelled) return;
        const e = err as DOMException;
        if (e?.name === 'NotAllowedError' || e?.name === 'PermissionDeniedError') {
          setCameraStatus('denied');
          setCameraErrorDetail('Izin kamera ditolak oleh browser.');
        } else if (e?.name === 'NotFoundError' || e?.name === 'DevicesNotFoundError') {
          setCameraStatus('unavailable');
          setCameraErrorDetail('Perangkat kamera tidak ditemukan.');
        } else {
          setCameraStatus('unavailable');
          setCameraErrorDetail(e?.message || 'Tidak dapat membuka kamera.');
        }
      }
    };

    startCameraAndScan();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      stopCamera();
    };
  }, [
    mode,
    facingMode,
    selectedMerchant,
    lockedMerchant,
    cameraRetrySeed,
    stopCamera,
    triggerDetectedMerchant,
  ]);

  // Generate real scannable EMVCo QRIS image for QR Transfer tab
  useEffect(() => {
    const amt = Number(personalQrNominal.replace(/\D/g, '')) || 0;
    const payload = buildPersonalQrisPayload({
      name: user.name,
      city: 'JAKARTA SELATAN',
      nmid: `ID1026${primaryAccount.number.slice(-9)}`,
      amount: amt > 0 ? amt : null,
    });

    QRCode.toDataURL(payload, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#003B73',
        light: '#FFFFFF',
      },
    })
      .then((url) => setPersonalQrDataUrl(url))
      .catch(() => {});
  }, [user.name, primaryAccount.number, personalQrNominal]);

  // Real flashlight / torch control
  const handleToggleFlash = async () => {
    const stream = streamRef.current;
    const track = stream?.getVideoTracks()[0];
    if (!track) {
      showToast('Kamera belum aktif untuk menyalakan flash', 'info');
      return;
    }
    const nextFlash = !flashOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: nextFlash } as MediaTrackConstraintSet],
      });
      setFlashOn(nextFlash);
      showToast(nextFlash ? 'Lampu kilat dinyalakan' : 'Lampu kilat dimatikan', 'info');
    } catch {
      showToast('Perangkat/kamera ini tidak mendukung kontrol flash', 'info');
    }
  };

  // Real Gallery Image QR Decoder
  const handleGalleryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1200;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.floor(img.width * scale));
        const h = Math.max(1, Math.floor(img.height * scale));

        const offscreen = document.createElement('canvas');
        offscreen.width = w;
        offscreen.height = h;
        const ctx = offscreen.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          showToast('Gagal memproses gambar QR', 'error');
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const decoded = jsQR(imgData.data, w, h, {
          inversionAttempts: 'attemptBoth',
        });

        if (decoded && decoded.data) {
          const parsed = parseScannedQr(decoded.data, 'gallery');
          showToast(`QR berhasil dibaca dari galeri: ${parsed.name}`, 'success');
          triggerDetectedMerchant(parsed);
        } else {
          showToast('Tidak ditemukan kode QR pada gambar yang dipilih', 'error');
        }
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showToast('Format gambar tidak dapat dibaca', 'error');
    };
    img.src = url;
  };

  const handleDownloadPersonalQr = () => {
    if (!personalQrDataUrl) return;
    const a = document.createElement('a');
    a.href = personalQrDataUrl;
    a.download = `QRIS-BRImo-${user.shortName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Gambar QRIS pribadi berhasil diunduh (.PNG)', 'success');
  };

  const amountNum = Number(amountInput.replace(/\D/g, '')) || 0;

  const handlePayQris = () => {
    if (!selectedMerchant) return;
    if (amountNum < 1000) {
      showToast('Masukkan nominal minimal Rp 1.000', 'error');
      return;
    }
    requestPinAndExecute({
      type: 'qris',
      direction: 'debit',
      title: 'Pembayaran QRIS',
      subtitle: `${selectedMerchant.name} • ${selectedMerchant.city}`,
      recipientName: selectedMerchant.name.toUpperCase(),
      recipientBank: selectedMerchant.isEmvQris ? 'QRIS Nasional' : 'QR Payment',
      recipientAccount: selectedMerchant.nmid,
      amount: amountNum,
      adminFee: 0,
      accountId: sourceAcc.id,
      category: 'Belanja & QRIS',
      extraFields: [
        { label: 'Lokasi / Tipe', value: selectedMerchant.city },
        { label: 'NMID / ID QR', value: selectedMerchant.nmid },
        {
          label: 'Sumber Scan',
          value:
            selectedMerchant.source === 'camera'
              ? 'Kamera Langsung (Live Scan)'
              : selectedMerchant.source === 'gallery'
              ? 'Scan Gambar Galeri'
              : 'Simulasi Merchant',
        },
      ],
    });
    setSelectedMerchant(null);
  };

  const handleSimulateNfcTap = (merchantName: string, price: number) => {
    setNfcTapping(true);
    setTimeout(() => {
      setNfcTapping(false);
      requestPinAndExecute({
        type: 'qris',
        direction: 'debit',
        title: 'Pembayaran QRIS Tap (NFC)',
        subtitle: merchantName,
        recipientName: merchantName.toUpperCase(),
        recipientBank: 'QRIS Tap NFC',
        recipientAccount: 'NFC-ID10259981',
        amount: price,
        adminFee: 0,
        accountId: sourceAcc.id,
        category: 'Belanja & QRIS',
        extraFields: [{ label: 'Metode', value: 'Contactless NFC Tap' }],
      });
    }, 950);
  };

  const personalNomNum = Number(personalQrNominal.replace(/\D/g, '')) || 0;

  return (
    <div className="h-full w-full flex flex-col bg-[#081526] text-white relative overflow-hidden">
      {/* Hidden canvas for jsQR live decoding & hidden file input for Gallery QR */}
      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleGalleryFileChange}
        className="hidden"
      />

      {/* Full-bleed Live Camera Video Layer (only visible in Scan mode) */}
      {mode === 'scan' && (
        <div className="absolute inset-0 z-0 bg-[#050E1B]">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              cameraStatus === 'active' ? 'opacity-100' : 'opacity-0'
            } ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
          />
          {/* Authentic dark vignette overlay around viewfinder */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#061224]/80 via-[#061224]/25 to-[#061224]/92 pointer-events-none" />
        </div>
      )}

      <StatusBar tone="light" />

      {/* Top Header + Mode Switcher */}
      <div className="px-4 pt-2 pb-3 relative z-20 shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <QrisWordmark light className="text-[20px]" />
            {mode === 'scan' && cameraStatus === 'active' ? (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#10B981]/25 text-[#6EE7B7] border border-[#10B981]/40">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" />
                Kamera Aktif
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-white/90">
                Cross-Border Ready
              </span>
            )}
          </div>

          {mode === 'scan' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                }
                aria-label="Ganti kamera depan atau belakang"
                title="Ganti Kamera"
                className="w-8.5 h-8.5 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-90 transition backdrop-blur-md"
              >
                <SwitchCamera className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleToggleFlash}
                aria-label="Flash kamera"
                title="Flash"
                className={`w-8.5 h-8.5 rounded-full flex items-center justify-center active:scale-90 transition backdrop-blur-md ${
                  flashOn ? 'bg-[#F37021] text-white' : 'bg-white/15 hover:bg-white/25 text-white'
                }`}
              >
                <Flashlight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Scan QR dari Galeri"
                title="Ambil QR dari Galeri"
                className="w-8.5 h-8.5 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-90 transition backdrop-blur-md"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* 3 BRImo QRIS Modes */}
        <div className="grid grid-cols-3 gap-1 bg-[#081526]/65 border border-white/15 p-1 rounded-xl backdrop-blur-md">
          {(
            [
              { id: 'scan', label: 'Scan QR', icon: <ScanLine className="w-3.5 h-3.5" /> },
              { id: 'show', label: 'QR Transfer', icon: <QrCode className="w-3.5 h-3.5" /> },
              { id: 'tap', label: 'QRIS Tap', icon: <Nfc className="w-3.5 h-3.5" /> },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`py-2 rounded-lg text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition ${
                mode === tab.id ? 'bg-white text-[#00529C] shadow' : 'text-white/85'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* MODE 1: LIVE CAMERA QR SCANNER */}
      {mode === 'scan' && (
        <div className="flex-1 flex flex-col justify-between px-4 pb-4 relative z-10 overflow-y-auto no-scrollbar">
          {/* Viewfinder Reticle */}
          <div className="my-auto py-2 flex flex-col items-center">
            <div
              className={`relative w-[236px] h-[236px] rounded-3xl flex items-center justify-center overflow-hidden transition-all ${
                lockedMerchant
                  ? 'border-2 border-[#34D399] bg-[#064E3B]/45 shadow-[0_0_30px_rgba(52,211,153,0.45)]'
                  : cameraStatus === 'active'
                  ? 'border border-white/25 bg-transparent shadow-[0_0_0_9999px_rgba(4,12,24,0.32)]'
                  : 'border border-white/15 bg-[#0D213B]/85 backdrop-blur-md'
              }`}
            >
              {/* 4 Glowing Corner Brackets */}
              <div
                className={`absolute top-2.5 left-2.5 w-8 h-8 border-t-[3.5px] border-l-[3.5px] rounded-tl-xl ${
                  lockedMerchant ? 'border-[#34D399]' : 'border-[#38BDF8]'
                }`}
              />
              <div
                className={`absolute top-2.5 right-2.5 w-8 h-8 border-t-[3.5px] border-r-[3.5px] rounded-tr-xl ${
                  lockedMerchant ? 'border-[#34D399]' : 'border-[#38BDF8]'
                }`}
              />
              <div
                className={`absolute bottom-2.5 left-2.5 w-8 h-8 border-b-[3.5px] border-l-[3.5px] rounded-bl-xl ${
                  lockedMerchant ? 'border-[#34D399]' : 'border-[#38BDF8]'
                }`}
              />
              <div
                className={`absolute bottom-2.5 right-2.5 w-8 h-8 border-b-[3.5px] border-r-[3.5px] rounded-br-xl ${
                  lockedMerchant ? 'border-[#34D399]' : 'border-[#38BDF8]'
                }`}
              />

              {/* Animated Scan Laser when actively scanning */}
              {cameraStatus === 'active' && !lockedMerchant && (
                <div className="absolute top-3 left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent shadow-[0_0_14px_#38BDF8] animate-scan-laser" />
              )}

              {/* State Overlay inside Viewfinder */}
              {lockedMerchant ? (
                <motion.div
                  initial={{ scale: 0.72, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center gap-1.5 text-center px-4"
                >
                  <CheckCircle2 className="w-12 h-12 text-[#34D399]" />
                  <span className="text-[12.5px] font-extrabold text-white">QR Berhasil Terbaca!</span>
                  <span className="text-[11px] font-semibold text-[#A7F3D0] truncate max-w-[190px]">
                    {lockedMerchant.name}
                  </span>
                </motion.div>
              ) : cameraStatus === 'starting' ? (
                <div className="text-center px-4">
                  <Camera className="w-9 h-9 mx-auto mb-2 text-[#38BDF8] animate-pulse" />
                  <p className="text-[11.5px] font-semibold text-white/90">
                    Membuka kamera perangkat...
                  </p>
                </div>
              ) : cameraStatus !== 'active' ? (
                <div className="text-center px-4 space-y-2">
                  <CameraOff className="w-8 h-8 mx-auto text-[#FDBA74]" />
                  <p className="text-[11.5px] font-bold text-white leading-snug">
                    {cameraStatus === 'insecure'
                      ? 'Kamera Memerlukan HTTPS'
                      : cameraStatus === 'denied'
                      ? 'Izin Kamera Belum Diberikan'
                      : 'Kamera Tidak Tersedia'}
                  </p>
                  <p className="text-[10px] text-white/75 leading-relaxed">
                    {cameraStatus === 'insecure'
                      ? 'Di HP lewat IP lokal HTTP, kamera diblokir browser. Buka di Vercel (HTTPS) / localhost, atau pilih gambar QR dari galeri.'
                      : cameraErrorDetail || 'Izinkan akses kamera atau scan gambar QR dari galeri.'}
                  </p>
                  <div className="flex items-center justify-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setCameraRetrySeed((s) => s + 1)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#00529C] text-white text-[10.5px] font-bold inline-flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Coba Lagi
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-lg bg-white text-[#00529C] text-[10.5px] font-bold inline-flex items-center gap-1"
                    >
                      <ImageIcon className="w-3 h-3" /> Galeri QR
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <p className="text-[11px] font-medium text-white/85 mt-3 text-center bg-[#081526]/65 px-3.5 py-1 rounded-full backdrop-blur-sm">
              {cameraStatus === 'active'
                ? 'Arahkan kamera ke kode QRIS / QR apa saja'
                : 'Anda tetap bisa scan gambar QR asli dari Galeri'}
            </p>
          </div>

          {/* Bottom Dock: Gallery Upload CTA + Quick Demo Merchant Chips */}
          <div className="bg-[#0A1A30]/82 backdrop-blur-md border border-white/15 rounded-2xl p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold text-[#93C5FD] uppercase tracking-wider">
                Scan Galeri atau Demo Cepat
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 rounded-full bg-white text-[#00529C] text-[10.5px] font-extrabold inline-flex items-center gap-1 active:scale-95 transition"
              >
                <ImageIcon className="w-3 h-3" /> Upload Foto QR
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {DEMO_MERCHANTS.map((m) => (
                <motion.button
                  key={m.id}
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={() => triggerDetectedMerchant(m)}
                  className="shrink-0 px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/18 border border-white/12 text-left flex items-center gap-2 transition"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#00529C] text-white flex items-center justify-center shrink-0">
                    {m.icon}
                  </div>
                  <div>
                    <p className="text-[10.5px] font-bold text-white whitespace-nowrap">{m.name}</p>
                    <p className="text-[9.5px] text-[#FDBA74] font-semibold tabular-nums">
                      {m.amount ? formatRupiahSpace(m.amount) : 'Input Nominal'}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: SHOW REAL SCANNABLE PERSONAL QRIS */}
      {mode === 'show' && (
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 flex flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full bg-white text-[#101828] rounded-3xl p-4.5 shadow-2xl text-center"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-[#F2F4F7]">
              <QrisWordmark className="text-[18px]" />
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857]">
                QRIS Asli (Bisa Discan!)
              </span>
            </div>

            <p className="text-[14px] font-extrabold text-[#101828] mt-2.5">{user.name.toUpperCase()}</p>
            <p className="text-[11px] text-[#667085] tabular-nums">
              {primaryAccount.name} • {primaryAccount.formattedNumber}
            </p>

            {/* Real QRCode image */}
            <div className="my-3 p-2.5 rounded-2xl bg-[#F8FAFC] border border-[#EAECF0] inline-block relative">
              {personalQrDataUrl ? (
                <img
                  src={personalQrDataUrl}
                  alt="Kode QRIS Pribadi BRImo"
                  className="w-44 h-44 mx-auto rounded-xl"
                />
              ) : (
                <div className="w-44 h-44 flex items-center justify-center text-[12px] text-[#667085]">
                  Membuat QR...
                </div>
              )}
              {personalNomNum > 0 && (
                <p className="text-[11.5px] font-extrabold text-[#00529C] tabular-nums mt-1">
                  Nominal: {formatRupiahSpace(personalNomNum)}
                </p>
              )}
            </div>

            {/* Optional Dynamic Nominal Input */}
            <div className="mb-3 text-left">
              <label className="block text-[10.5px] font-semibold text-[#667085] mb-1">
                Set Nominal QR Dinamis (Opsional — coba scan pakai HP lain!)
              </label>
              <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#E4E7EC] rounded-xl px-3 h-9.5">
                <span className="text-[12px] font-bold text-[#00529C]">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={personalNomNum > 0 ? formatNumber(personalNomNum) : ''}
                  onChange={(e) => setPersonalQrNominal(e.target.value.replace(/\D/g, ''))}
                  placeholder="Kosongkan untuk QR Statis"
                  className="w-full text-[13px] font-bold text-[#101828] tabular-nums bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadPersonalQr}
                className="h-10.5 rounded-xl border border-[#00529C] text-[#00529C] font-bold text-[12px] flex items-center justify-center gap-1.5 active:scale-95 transition"
              >
                <Download className="w-4 h-4" /> Simpan PNG
              </button>
              <button
                type="button"
                onClick={() =>
                  creditIncomingFunds(
                    personalNomNum > 0 ? personalNomNum : 150000,
                    'BUDI SANTOSO WIJAYA',
                    'Bayar via QRIS Transfer'
                  )
                }
                className="h-10.5 rounded-xl bri-card-gradient text-white font-bold text-[12px] shadow active:scale-95 transition"
              >
                Terima +{personalNomNum > 0 ? formatRupiahSpace(personalNomNum) : 'Rp150rb'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODE 3: QRIS TAP (NFC) */}
      {mode === 'tap' && (
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 flex flex-col justify-between items-center text-center">
          <div className="my-auto py-4 flex flex-col items-center">
            <div className="relative flex items-center justify-center mb-6">
              <span className="absolute w-36 h-36 rounded-full bg-[#1078CA]/30 animate-pulse-ring" />
              <span
                className="absolute w-36 h-36 rounded-full bg-[#F37021]/25 animate-pulse-ring"
                style={{ animationDelay: '0.7s' }}
              />
              <motion.div
                animate={nfcTapping ? { scale: [1, 1.15, 0.95, 1.1] } : {}}
                className="w-24 h-24 rounded-full bri-card-gradient border-4 border-white/30 flex items-center justify-center shadow-2xl relative z-10"
              >
                <Nfc className="w-11 h-11 text-white" />
              </motion.div>
            </div>
            <h2 className="text-[18px] font-extrabold">QRIS Tap Contactless</h2>
            <p className="text-[12px] text-white/75 max-w-[260px] mt-1">
              {nfcTapping
                ? 'Menghubungkan ke terminal EDC NFC...'
                : 'Dekatkan ponsel Anda ke mesin EDC atau gerbang MRT / Transjakarta.'}
            </p>
          </div>

          <div className="w-full bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 space-y-2">
            <p className="text-[10.5px] font-bold text-[#93C5FD] uppercase tracking-wider text-left">
              Simulasi Tap Terminal NFC
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSimulateNfcTap('Gate MRT Jakarta', 14000)}
                className="p-3 rounded-xl bg-white/12 hover:bg-white/20 flex items-center gap-2 text-left"
              >
                <TrainFront className="w-5 h-5 text-[#FDBA74] shrink-0" />
                <div>
                  <p className="text-[11.5px] font-bold">MRT Jakarta</p>
                  <p className="text-[10.5px] text-white/80 tabular-nums">Rp 14.000</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleSimulateNfcTap('Transjakarta Halte Bundaran HI', 3500)}
                className="p-3 rounded-xl bg-white/12 hover:bg-white/20 flex items-center gap-2 text-left"
              >
                <TrainFront className="w-5 h-5 text-[#38BDF8] shrink-0" />
                <div>
                  <p className="text-[11.5px] font-bold">Transjakarta</p>
                  <p className="text-[10.5px] text-white/80 tabular-nums">Rp 3.500</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Confirmation Bottom Sheet */}
      <AnimatePresence>
        {selectedMerchant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/65 flex items-end"
            onClick={() => setSelectedMerchant(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white text-[#101828] rounded-t-[28px] p-5 pb-7 space-y-3.5 max-h-[88%] overflow-y-auto no-scrollbar"
            >
              <div className="w-10 h-1 bg-[#D0D5DD] rounded-full mx-auto" />

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <QrisWordmark className="text-[15px]" />
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#E8F3FC] text-[#00529C]">
                      {selectedMerchant.source === 'camera'
                        ? 'Scan Kamera Asli'
                        : selectedMerchant.source === 'gallery'
                        ? 'Scan Galeri Asli'
                        : 'Demo Merchant'}
                    </span>
                  </div>
                  <h3 className="text-[16px] font-extrabold text-[#101828] mt-1 break-words">
                    {selectedMerchant.name}
                  </h3>
                  <p className="text-[11px] text-[#667085]">
                    {selectedMerchant.city} • {selectedMerchant.nmid}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-[10px] font-bold shrink-0">
                  Gratis Admin
                </span>
              </div>

              {/* Show decoded QR verification pill when scanned from real camera/gallery */}
              {selectedMerchant.source !== 'demo' && (
                <div className="px-3 py-2 rounded-xl bg-[#F0F7FF] border border-[#B2DDFF] text-[10.5px] text-[#00529C]">
                  <p className="font-bold">
                    {selectedMerchant.isEmvQris
                      ? 'Payload Standar EMVCo QRIS Terdeteksi:'
                      : 'Data QR Berhasil Didekode:'}
                  </p>
                  <p className="font-mono text-[10px] text-[#475467] truncate mt-0.5">
                    {selectedMerchant.rawPayload}
                  </p>
                </div>
              )}

              <div className="bg-[#F8FAFC] rounded-2xl p-3.5 border border-[#EAECF0]">
                <label className="block text-[11.5px] font-semibold text-[#667085] mb-1">
                  Nominal Pembayaran
                </label>
                <div className="flex items-baseline gap-2">
                  <span className="text-[18px] font-extrabold text-[#00529C]">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={amountNum > 0 ? formatNumber(amountNum) : ''}
                    onChange={(e) => setAmountInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="Masukkan nominal"
                    className="w-full text-[24px] font-extrabold text-[#101828] tabular-nums bg-transparent focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {[15000, 25000, 50000, 100000].map((nom) => (
                    <button
                      key={nom}
                      type="button"
                      onClick={() => setAmountInput(String(nom))}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold tabular-nums ${
                        amountNum === nom
                          ? 'bg-[#00529C] text-white'
                          : 'bg-white border border-[#E4E7EC] text-[#344054]'
                      }`}
                    >
                      {formatRupiahSpace(nom)}
                    </button>
                  ))}
                </div>
              </div>

              <AccountSelector selectedId={sourceAcc.id} onSelect={setSourceAcc} />

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handlePayQris}
                className="w-full h-12 rounded-xl bri-card-gradient text-white font-bold text-[15px] shadow-md shadow-[#00529C]/25"
              >
                Bayar Sekarang {amountNum > 0 ? formatRupiahSpace(amountNum) : ''}
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
