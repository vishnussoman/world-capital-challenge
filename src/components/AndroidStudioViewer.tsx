/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Android Studio Project & Codebase Explorer
 * Allows browsing the complete Kotlin/Compose codebase, copying files,
 * downloading a ready-to-run ZIP bundle, and reading build/signing guides.
 */

import React, { useState } from 'react';
import { ANDROID_PROJECT_FILES, AndroidFile } from '../data/androidProjectFiles';
import JSZip from 'jszip';
import {
  FolderTree,
  FileCode,
  Download,
  Copy,
  Check,
  Terminal,
  ShieldCheck,
  Smartphone,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

export const AndroidStudioViewer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<AndroidFile>(ANDROID_PROJECT_FILES[3]); // Default to app/build.gradle.kts
  const [copied, setCopied] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [activeTab, setActiveTab] = useState<'code' | 'guide'>('code');

  const handleCopy = () => {
    soundManager.playClick();
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    soundManager.playClick();
    setIsZipping(true);
    try {
      const zip = new JSZip();

      // Add each file to its path inside the zip archive
      for (const file of ANDROID_PROJECT_FILES) {
        zip.file(file.path, file.content);
      }

      // Add gradlew stub script
      zip.file(
        'gradlew',
        `#!/usr/bin/env sh
# Gradle wrapper execution script for Unix
exec gradle "$@"
`,
        { unixPermissions: '755' }
      );

      zip.file(
        'gradlew.bat',
        `@rem Gradle wrapper script for Windows
gradle %*
`
      );

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'WorldCapitalChallenge-AndroidStudio.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      soundManager.playCorrect();
    } catch (err) {
      console.error('Failed to generate ZIP', err);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-slate-900/90 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 tracking-tight flex items-center gap-2">
              Android Studio Project Center
              <span className="text-xs font-normal text-slate-400">· Kotlin & Compose</span>
            </h2>
            <p className="text-xs text-slate-400">
              Ready-to-compile project with Jetpack Compose Canvas, Room, and Material 3
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Tab Selector */}
          <div className="flex items-center gap-1 p-1 bg-slate-800 rounded-lg">
            <button
              onClick={() => {
                soundManager.playClick();
                setActiveTab('code');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'code'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Source Explorer
            </button>
            <button
              onClick={() => {
                soundManager.playClick();
                setActiveTab('guide');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'guide'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Build & Play Store Guide
            </button>
          </div>

          {/* Download ZIP Button */}
          <button
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-all shadow-lg shadow-emerald-950 active:scale-95 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {isZipping ? 'Packaging ZIP...' : 'Download Project (.ZIP)'}
          </button>
        </div>
      </div>

      {activeTab === 'code' ? (
        /* Code Explorer Split View */
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-[520px] overflow-hidden">
          {/* File Tree Navigation (Sidebar) */}
          <div className="md:col-span-4 bg-slate-900/40 border-r border-slate-800 flex flex-col h-full overflow-y-auto p-3">
            <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-400">
              <FolderTree className="w-3.5 h-3.5 text-slate-400" />
              <span>Project Structure ({ANDROID_PROJECT_FILES.length} files)</span>
            </div>

            <div className="space-y-1 mt-1">
              {ANDROID_PROJECT_FILES.map(file => {
                const isSelected = selectedFile.path === file.path;
                return (
                  <button
                    key={file.path}
                    onClick={() => {
                      soundManager.playClick();
                      setSelectedFile(file);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-all ${
                      isSelected
                        ? 'bg-amber-500/10 border border-amber-500/30 text-amber-300 font-medium'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span className="font-mono truncate">{file.path}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Code Viewer Panel */}
          <div className="md:col-span-8 flex flex-col h-full bg-slate-950">
            {/* File info bar */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800/80 bg-slate-900/30">
              <div className="min-w-0 pr-3">
                <div className="font-mono text-xs font-semibold text-slate-200 truncate">
                  {selectedFile.path}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {selectedFile.description}
                </div>
              </div>

              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 hover:text-white transition-all shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy File</span>
                  </>
                )}
              </button>
            </div>

            {/* Code Content */}
            <div className="flex-1 overflow-auto p-4 bg-[#070b12]">
              <pre className="font-mono text-xs text-slate-300 leading-relaxed whitespace-pre font-normal selection:bg-amber-500/30">
                <code>{selectedFile.content}</code>
              </pre>
            </div>
          </div>
        </div>
      ) : (
        /* Step-by-Step Build & Release Guide */
        <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-4xl mx-auto">
          {/* Step 1 */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-amber-400">
              <Terminal className="w-4 h-4" />
              <span>Step 1: Open & Run on Device or Emulator</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Unzip the downloaded project and open it in <strong>Android Studio Ladybug (2024.2+)</strong>. Connect your physical Android phone with USB Debugging enabled, or boot a pixel emulator.
            </p>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 font-mono text-xs text-emerald-400 flex items-center justify-between">
              <code>./gradlew installDebug</code>
              <button
                onClick={() => navigator.clipboard.writeText('./gradlew installDebug')}
                className="text-slate-400 hover:text-slate-200"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-sky-400">
              <Smartphone className="w-4 h-4" />
              <span>Step 2: Build an Installable APK (Direct Sideloading)</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              If you want to send a standalone <code>.apk</code> directly to your friends or test device:
            </p>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 font-mono text-xs text-emerald-400 flex items-center justify-between">
              <code>./gradlew assembleDebug</code>
              <button
                onClick={() => navigator.clipboard.writeText('./gradlew assembleDebug')}
                className="text-slate-400 hover:text-slate-200"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Generated APK path: <code>app/build/outputs/apk/debug/app-debug.apk</code>
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Step 3: Generate Upload Keystore for Google Play</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Google Play requires signed bundles with a cryptographic key. Generate your upload key:
            </p>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 font-mono text-xs text-slate-300 overflow-x-auto">
              <code>
                keytool -genkey -v -keystore worldcapital_release.keystore -alias worldcapitalkey -keyalg RSA -keysize 2048 -validity 10000
              </code>
            </div>
          </div>

          {/* Step 4 */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-purple-400">
              <Sparkles className="w-4 h-4" />
              <span>Step 4: Generate Signed Release AAB (Android App Bundle)</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Build the optimized, ProGuard-shrunk Google Play submission bundle:
            </p>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 font-mono text-xs text-emerald-400 flex items-center justify-between">
              <code>./gradlew bundleRelease</code>
              <button
                onClick={() => navigator.clipboard.writeText('./gradlew bundleRelease')}
                className="text-slate-400 hover:text-slate-200"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Upload the resulting bundle located at: <code>app/build/outputs/bundle/release/app-release.aab</code> to Google Play Console.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
