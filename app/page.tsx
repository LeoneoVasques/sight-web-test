"use client";

import { useState } from "react";
import ImageUpload from "./components/ImageUpload";
import Viewer360 from "./components/Viewer360";
import { Camera } from "lucide-react";

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  const handleImageSelected = (file: File) => {
    setSelectedImage(file);
  };

  const handleClearImage = () => {
    setSelectedImage(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
      {/* Header */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Camera className="w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">Sight 360</h1>
          </div>
          <p className="text-sm text-zinc-500 font-medium hidden sm:block">
            Tour Virtual Interativo
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Explore ambientes em <span className="text-blue-600 dark:text-blue-500">360 Graus</span>
          </h2>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Faça upload de suas imagens equirretangulares e crie tours visuais imersivos instantaneamente diretamente no seu navegador.
          </p>
        </div>

        <div className="transition-all duration-500 ease-in-out">
          {!selectedImage ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <ImageUpload onImageSelected={handleImageSelected} />
            </div>
          ) : (
            <div className="animate-in fade-in zoom-in-95 duration-500">
              <Viewer360 imageFile={selectedImage} onClear={handleClearImage} />

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
                <div className="bg-white dark:bg-zinc-900/50 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                  <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Interação Fluida</h4>
                  <p>Clique e arraste o mouse em qualquer direção para olhar ao redor do ambiente.</p>
                </div>
                <div className="bg-white dark:bg-zinc-900/50 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                  <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Zoom Integrado</h4>
                  <p>Use o scroll do mouse ou pinça no touchpad para aproximar detalhes da imagem.</p>
                </div>
                <div className="bg-white dark:bg-zinc-900/50 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                  <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Imersão Total</h4>
                  <p>Utilize o botão de tela cheia no canto superior direito para maximizar sua visão.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-8 text-center text-sm text-zinc-500">
        <p>© {new Date().getFullYear()} Sight-web. Construído para ser incrível.</p>
      </footer>
    </div>
  );
}
