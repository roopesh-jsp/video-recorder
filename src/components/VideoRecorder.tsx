"use client";
import React, { useRef, useState } from "react";
const RecordIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="12" r="8" />
  </svg>
);

const StopIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
);

const DownloadIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <polyline points="7 10 12 15 17 10"></polyline>
    <line x1="12" y1="15" x2="12" y2="3"></line>
  </svg>
);
const VideoRecorder = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const startRecrording = async () => {
    setVideoUrl(null);
    try {
      // getting access to camera and mic
      const videoStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      // for showing the live preview of the camera
      if (videoRef.current) {
        videoRef.current.srcObject = videoStream;
        videoRef.current.play();
      }

      // recording the the above video stream
      const mediaRecorder = new MediaRecorder(videoStream);
      mediaRecorderRef.current = mediaRecorder;
      // storing the video data chuncks in an array
      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      // storing the video url form chuncks on rec stop
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        //METHOD 1 : DOWNLOAD AUTOMATICALLY
        // const a = document.createElement("a");
        // document.body.appendChild(a);
        // a.style.display = "none";
        // a.href = url;
        // a.download = "recording.webm"; // Set the file name
        // a.click();
        // window.URL.revokeObjectURL(url); // Clean up
        // document.body.removeChild(a);
        // Stop all tracks to turn off the camera light
        videoStream.getTracks().forEach((track) => track.stop());
      };

      // this is imp to start the recording
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.log("error recoring video :", error);
    }
  };
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      //  mediaRecorder.onstop gets triggered on above start rec function
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
      <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-xl space-y-6">
        {/* Recording Video */}
        <video
          ref={videoRef}
          width={640}
          height={480}
          muted
          className="rounded-lg border border-gray-300 shadow-sm w-full"
        />

        {/* Controls */}
        <div className="flex justify-center space-x-4">
          <button
            onClick={startRecrording}
            className="px-5 py-2 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-600 transition"
          >
            Start
          </button>
          <button
            onClick={stopRecording}
            className="px-5 py-2 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition"
          >
            Stop
          </button>
        </div>

        {/* Playback Section */}
        {videoUrl && (
          <div className="mt-6 space-y-4">
            <h4 className="text-lg font-semibold text-gray-700">Playback</h4>
            <video
              src={videoUrl}
              width={500}
              height={375}
              controls
              className="rounded-lg border border-gray-300 shadow-sm w-full"
            />
            <a
              href={videoUrl}
              download="recording.webm"
              className="block text-center"
            >
              <button className="px-5 py-2 rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition">
                Download
              </button>
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoRecorder;
