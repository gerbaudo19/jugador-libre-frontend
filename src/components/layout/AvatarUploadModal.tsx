'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Trash2, Upload, AlertCircle, CheckCircle2, X, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { authApi } from '../../lib/api';
import { getAvatarUrl } from '../../utils/avatar';

interface AvatarUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AvatarUploadModal({ isOpen, onClose }: AvatarUploadModalProps) {
  const { user, updateUser } = useAuth();
  const { tx } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Escape key closes modal & lock background scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  // Clean local object URL on unmount or file change
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen || !mounted) return null;

  const processFile = (file: File) => {
    setError(null);
    setSuccess(null);

    if (file.size > 5 * 1024 * 1024) {
      setError(
        tx(
          'El archivo excede el tamaño máximo permitido de 5 MB.',
          'The file exceeds the maximum allowed size of 5 MB.'
        )
      );
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setError(
        tx(
          'Formato no válido. Solo se admiten archivos JPEG, PNG y WebP.',
          'Invalid format. Only JPEG, PNG, and WebP files are supported.'
        )
      );
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      setIsUploading(true);
      setError(null);
      setSuccess(null);

      const res = await authApi.uploadAvatar(selectedFile);
      if (res.data) {
        updateUser(res.data);
        setSuccess(tx('¡Foto de perfil actualizada con éxito!', 'Profile photo updated successfully!'));
        setSelectedFile(null);
        setTimeout(() => {
          onClose();
          setSuccess(null);
        }, 1200);
      }
    } catch (err: any) {
      setError(err.message || tx('Error al subir la imagen', 'Error uploading image'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async () => {
    if (
      !confirm(
        tx(
          '¿Estás seguro de que deseas eliminar tu foto de perfil?',
          'Are you sure you want to remove your profile photo?'
        )
      )
    )
      return;

    try {
      setIsUploading(true);
      setError(null);
      const res = await authApi.deleteAvatar();
      if (res.data) {
        updateUser(res.data);
        setPreviewUrl(null);
        setSelectedFile(null);
        setSuccess(tx('Foto de perfil eliminada.', 'Profile photo removed.'));
        setTimeout(() => {
          onClose();
          setSuccess(null);
        }, 1000);
      }
    } catch (err: any) {
      setError(err.message || tx('Error al eliminar la imagen', 'Error removing image'));
    } finally {
      setIsUploading(false);
    }
  };

  const currentDisplayAvatar = previewUrl || getAvatarUrl(user?.avatar_url);
  const userInitials =
    (user?.first_name?.[0] || '') + (user?.last_name?.[0] || user?.organization_name?.[0] || 'U');

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6"
      style={{ isolation: 'isolate' }}
    >
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-150"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="relative bg-[#121715] text-[#ECEAE4] rounded-none border border-white/[0.12] w-full max-w-md max-h-[92dvh] overflow-y-auto z-10 animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.09] bg-[#0E1311]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-none bg-[#121715] text-[#A0A8A3] border border-white/[0.12] flex items-center justify-center">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="jl-display font-bold text-[#ECEAE4] text-base leading-tight tracking-[-0.02em]">
                {tx('Foto de perfil', 'Profile Photo')}
              </h3>
              <p className="text-[11px] text-[#A0A8A3]">
                {tx('Personaliza tu imagen pública', 'Customize your public portrait or crest')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#6D7671] hover:text-[#ECEAE4] p-1.5 rounded-none hover:bg-[#161D1A] transition-colors"
            title={tx('Cerrar ventana', 'Close window')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6 flex flex-col items-center">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`w-full flex flex-col items-center justify-center p-5 rounded-none border border-dashed transition-colors mb-4 ${
              isDragging
                ? 'border-[#22C55E] bg-[#161D1A]'
                : 'border-white/[0.18] bg-[#0E1311] hover:border-white/[0.3]'
            }`}
          >
            <div className="relative group my-2">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border border-white/[0.15] overflow-hidden bg-[#121715] flex items-center justify-center">
                {currentDisplayAvatar ? (
                  <img
                    src={currentDisplayAvatar}
                    alt={tx('Avatar de perfil', 'Profile avatar')}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl sm:text-4xl font-bold text-[#ECEAE4] uppercase tracking-wider">
                    {userInitials || 'JL'}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-1 right-1 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] p-2 rounded-none transition-colors font-bold"
                title={tx('Seleccionar imagen de tu dispositivo', 'Select image from your device')}
              >
                <Upload className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 text-xs font-semibold text-[#ECEAE4] hover:text-[#22C55E] underline underline-offset-4 transition-colors"
            >
              {tx('Seleccionar foto de tu dispositivo', 'Select photo from your device')}
            </button>
            <span className="text-[11px] text-[#6D7671] mt-1">
              {tx('o arrastra y suelta tu archivo aquí', 'or drag and drop your image here')}
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="w-full bg-[#0E1311] rounded-none p-3.5 border border-white/[0.09] text-[11px] text-[#A0A8A3] space-y-1 mb-4">
            <p className="flex items-center gap-1.5 font-semibold text-[#ECEAE4]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
              <span>
                {tx(
                  'Formatos permitidos: JPEG, PNG y WebP (máx. 5 MB)',
                  'Supported formats: JPEG, PNG, and WebP (max 5 MB)'
                )}
              </span>
            </p>
            <p className="text-[#6D7671] pl-5">
              {tx(
                'La imagen se recortará y adaptará automáticamente en formato cuadrado para tu ficha técnica y membrete.',
                'Your image will be automatically cropped and optimized in square format for your profile and letterhead.'
              )}
            </p>
          </div>

          {error && (
            <div className="w-full p-3 mb-4 rounded-none bg-[#0E1311] border border-rose-400/40 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="w-full p-3 mb-4 rounded-none bg-[#0E1311] border border-[#22C55E]/40 text-[#ECEAE4] text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#22C55E]" />
              <span>{success}</span>
            </div>
          )}

          {/* Botonera de acciones */}
          <div className="w-full flex items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
            {user?.avatar_url ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isUploading}
                className="px-3.5 py-2 rounded-none border border-rose-400/40 bg-[#0E1311] hover:bg-rose-950/30 text-rose-400 font-semibold text-xs flex items-center gap-1.5 transition-colors"
                title={tx('Eliminar foto actual', 'Remove current photo')}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{tx('Eliminar', 'Remove')}</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isUploading}
                className="px-3.5 py-2 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs transition-colors"
              >
                {tx('Cancelar', 'Cancel')}
              </button>

              <button
                type="button"
                onClick={handleUpload}
                disabled={!selectedFile || isUploading}
                className="px-4 py-2 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-40"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{tx('Optimizando...', 'Optimizing...')}</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    <span>{tx('Guardar foto', 'Save photo')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
