"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, Image as ImageIcon, X } from "lucide-react";

interface ImageUploadProps {
  onImageSelected: (file: File) => void;
}

export default function ImageUpload({ onImageSelected }: ImageUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        onImageSelected(file);
      } else {
        alert("Por favor, selecione um arquivo de imagem válido.");
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.type.startsWith("image/")) {
        onImageSelected(file);
      } else {
        alert("Por favor, selecione um arquivo de imagem válido.");
      }
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div
      className={`relative w-full max-w-2xl mx-auto rounded-2xl border-2 border-dashed transition-all duration-300 ease-in-out flex flex-col items-center justify-center p-12 cursor-pointer group hover:bg-zinc-50 dark:hover:bg-zinc-900/50 ${
        isDragActive
          ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/10"
          : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600"
      }`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        accept="image/jpeg, image/png, image/webp"
        className="hidden"
      />
      <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
        <UploadCloud className="w-8 h-8 text-blue-600 dark:text-blue-400" />
      </div>
      <h3 className="text-xl font-semibold mb-2 text-zinc-800 dark:text-zinc-200">
        Faça upload da imagem 360º
      </h3>
      <p className="text-zinc-500 dark:text-zinc-400 text-center mb-6 max-w-sm">
        Arraste e solte sua imagem equirretangular aqui, ou clique para selecionar do seu computador.
      </p>
      
      <div className="flex items-center gap-2 text-sm text-zinc-400 dark:text-zinc-500 font-medium bg-white dark:bg-zinc-900 px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-sm">
        <ImageIcon className="w-4 h-4" />
        Suporta JPG, PNG e WebP
      </div>
    </div>
  );
}
