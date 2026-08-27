
import React, { useRef, useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import gsap from "gsap"
import SplitType from "split-type"
import {
  FaGithub,
  FaLinkedin,
  FaTwitter,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhone,
  FaUpload,
  FaTimes,
} from "react-icons/fa"

const CONTACT_EMAIL = "helprupakrc@gmail.com"
const PHONE_NUMBER = "+91 9732262005"
const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
]
const ACCEPTED_FILE_EXTENSIONS = ".pdf,.doc,.docx,.png,.jpg,.jpeg"
const MAX_FILE_SIZE = 10 * 1024 * 1024

type SubmitStatus = "idle" | "sending" | "success" | "error"

export default function Contact() {
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const formRef = useRef<HTMLFormElement | null>(null)
  const particlesRef = useRef<HTMLDivElement | null>(null)
  const timeoutRef = useRef<number | null>(null)
  const socialIconsRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<SubmitStatus>("idle")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      forceUpdate(v => v + 1);
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const isLight = document.documentElement.classList.contains("light");

  // particle bg
  useEffect(() => {
    if (!particlesRef.current || typeof window === "undefined") return

    const createParticle = () => {
      const particle = document.createElement("div")
      particle.className = "particle"
      particle.style.position = "absolute"
      particle.style.borderRadius = "50%"
      particle.style.pointerEvents = "none"
      particle.style.zIndex = "1"
      particle.style.opacity = "0.6"
      particle.style.background =
        "radial-gradient(circle at 30% 30%, #22d3ee, #a855f7)"

      const size = Math.random() * 4 + 2
      particle.style.width = `${size}px`
      particle.style.height = `${size}px`

      const x = Math.random() * window.innerWidth
      const y = Math.random() * window.innerHeight
      const duration = Math.random() * 3 + 2

      particle.style.left = `${x}px`
      particle.style.top = `${y}px`

      particlesRef.current?.appendChild(particle)

      gsap.to(particle, {
        y: "-120vh",
        x: "+=20",
        duration,
        ease: "power2.inOut",
        onComplete: () => {
          particle.remove()
        },
      })
    }

    const interval = window.setInterval(createParticle, 300)
    return () => window.clearInterval(interval)
  }, [])

  // heading animation (white text)
  useEffect(() => {
    if (!headingRef.current) return
    try {
      const split = new SplitType(headingRef.current, {
        types: "chars,words",
      })

      gsap.from(split.chars, {
        opacity: 0,
        y: 40,
        stagger: 0.03,
        duration: 0.7,
        ease: "power4.out",
      })
    } catch (err) {
      console.warn("Heading animation failed:", err)
    }

    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }
  }, [])

  // subtle float for socials
  useEffect(() => {
    if (!socialIconsRef.current) return
    const items = Array.from(socialIconsRef.current.children)
    gsap.to(items, {
      y: -6,
      duration: 3,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      stagger: 0.2,
    })
  }, [])

  const resetStatus = (ms = 4000) => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => {
      setStatus("idle")
      timeoutRef.current = null
    }, ms)
  }

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message })
    window.setTimeout(() => setToast(null), 4500)
  }

  const selectFile = (file: File | undefined) => {
    if (!file) return
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
    if (!ACCEPTED_FILE_TYPES.includes(file.type) || !ACCEPTED_FILE_EXTENSIONS.split(",").includes(extension)) {
      showToast("error", "Invalid file type. Please choose a PDF, DOC, DOCX, PNG, JPG, or JPEG file.")
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      showToast("error", "File size must be 10 MB or smaller.")
      return
    }
    setSelectedFile(file)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!formRef.current || isSubmitting) return

    const form = formRef.current

    const name = (
      form.elements.namedItem("user_name") as HTMLInputElement
    ).value.trim()

    const email = (
      form.elements.namedItem("user_email") as HTMLInputElement
    ).value.trim()

    const message = (
      form.elements.namedItem("message") as HTMLTextAreaElement
    ).value.trim()

    // Required validation
    if (!name || !email || !message) {
      showToast("error", "Please fill in your name, email, and message.")
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(email)) {
      showToast("error", "Please enter a valid email address.")
      return
    }

    if (!WEB3FORMS_ACCESS_KEY) {
      console.error("Web3Forms access key missing.")
      showToast("error", "The contact form is not configured yet.")
      setStatus("error")
      resetStatus()
      return
    }

    setIsSubmitting(true)
    setStatus("sending")

    try {
      let attachmentLink = ""
      if (selectedFile) {
        if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
          throw new Error("Cloudinary upload is not configured.")
        }

        const uploadData = new FormData()
        uploadData.append("file", selectedFile)
        uploadData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET)

        const uploadResponse = await fetch(
          `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`,
          { method: "POST", body: uploadData }
        )
        const uploadResult = await uploadResponse.json() as {
          secure_url?: string
          error?: { message?: string }
        }
        console.log("[Cloudinary] Response:", {
          status: uploadResponse.status,
          ok: uploadResponse.ok,
          body: uploadResult,
        })
        if (!uploadResponse.ok || !uploadResult.secure_url) {
          throw new Error(uploadResult.error?.message || "Cloudinary upload failed.")
        }
        attachmentLink = uploadResult.secure_url
      }

      const formData = new FormData()
      formData.append("access_key", WEB3FORMS_ACCESS_KEY)
      formData.append("name", name)
      formData.append("email", email)
      formData.append("subject", (form.elements.namedItem("subject") as HTMLInputElement).value.trim() || "Portfolio contact")
      formData.append("message", message)
      formData.append("botcheck", (form.elements.namedItem("botcheck") as HTMLInputElement).value)
      if (attachmentLink) formData.append("attachment_link", attachmentLink)

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      })
      const responseText = await response.text()
      let result: { success?: boolean; message?: string }
      try {
        result = JSON.parse(responseText) as { success?: boolean; message?: string }
      } catch {
        result = { message: responseText || "Web3Forms returned an invalid response." }
      }
      console.log("[Web3Forms] Response:", {
        status: response.status,
        ok: response.ok,
        body: result,
      })
      if (!response.ok || !result.success) {
        throw new Error(result.message || `Web3Forms request failed (${response.status}).`)
      }

      setStatus("success")
      form.reset()
      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ""
      showToast("success", "Message sent successfully.")
    } catch (err) {
      console.error(err)
      setStatus("error")
      showToast(
        "error",
        err instanceof TypeError
          ? "Network error. Please check your connection and try again."
          : err instanceof Error
            ? err.message
            : "Web3Forms submission failed. Please try again."
      )
    } finally {
      setIsSubmitting(false)
      resetStatus()
    }
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
      const notification = document.createElement("div")
      notification.textContent = "Email copied! ✨"
      notification.className = "floating-notification"
      document.body.appendChild(notification)

      gsap.fromTo(
        notification,
        { y: 0, opacity: 0 },
        { y: -40, opacity: 1, duration: 0.3, ease: "power2.out" }
      )
      gsap.to(notification, {
        y: -80,
        opacity: 0,
        duration: 0.6,
        ease: "power2.in",
        delay: 0.9,
        onComplete: () => notification.remove(),
      })
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`
    }
  }

  return (
    <section
      id="contact"
      className={`relative min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 md:px-8 lg:px-12 py-16 overflow-hidden transition-colors duration-500 ${isLight ? "bg-gradient-to-b from-white via-slate-50 to-white text-gray-900" : "bg-black text-white"}`}
    >
      {/* soft color glows, bg still black */}
      <div className="pointer-events-none absolute inset-0 -z-20">
        <div
          className={`absolute -top-40 -left-32 h-80 w-80 rounded-full blur-3xl ${isLight ? "bg-cyan-400/25" : "bg-cyan-500/20"
            }`}
        />
        <div
          className={`absolute -bottom-32 -right-32 h-80 w-80 rounded-full blur-3xl ${isLight ? "bg-purple-400/25" : "bg-purple-500/25"
            }`}
        />
        <div
          className={`absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${isLight ? "bg-pink-400/15" : "bg-pink-500/10"
            }`}
        />
      </div>

      {/* particles */}
      <div
        ref={particlesRef}
        className="pointer-events-none absolute inset-0 -z-10"
      />

      {/* heading */}
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="mb-12 text-center"
      >
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400/80">
          Contact
        </p>
        <h2
          ref={headingRef}
          className={`text-3xl sm:text-5xl md:text-6xl font-black tracking-tight ${isLight ? "text-gray-900" : "text-white"
            }`}
        >
          Let&apos;s Build Something Epic
        </h2>
        <p
          className={`mt-4 max-w-2xl text-sm sm:text-base mx-auto ${isLight ? "text-gray-600" : "text-neutral-400"
            }`}
        >
          Drop a message about your idea, collaboration, or project. Replies
          usually land within 24 hours.
        </p>
      </motion.div>

      {/* content grid */}
      <div className="grid w-full max-w-5xl grid-cols-1 gap-10 lg:grid-cols-2">
        {/* left: cards + socials */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="space-y-6"
        >
          <InfoCard
            icon={<FaEnvelope className="h-4 w-4" />} isLight={isLight}
            label="Email"
            pillColor="from-cyan-500 to-sky-500"
          >
            <button
              type="button"
              onClick={handleCopyEmail}
              className="mt-1 font-mono text-sm text-cyan-400 hover:text-cyan-300 hover:underline break-all"
            >
              {CONTACT_EMAIL}
            </button>
          </InfoCard>

          <InfoCard
            icon={<FaPhone className="h-4 w-4" />}
            isLight={isLight}
            label="Phone"
            pillColor="from-emerald-500 to-lime-500"
          >
            <a
              href={`tel:${PHONE_NUMBER.replace(/\s/g, "")}`}
              className="mt-1 inline-block font-mono text-sm text-emerald-400 hover:text-emerald-300 hover:underline"
            >
              {PHONE_NUMBER}
            </a>
          </InfoCard>

          <InfoCard
            icon={<FaMapMarkerAlt className="h-4 w-4" />}
            isLight={isLight}
            label="Location"
            pillColor="from-purple-500 to-pink-500"
          >
            <p
              className={`mt-1 text-sm ${isLight ? "text-gray-700" : "text-neutral-300"
                }`}
            >
              Remote • Available worldwide
            </p>
          </InfoCard>

          <div
            className={`mt-8 pt-6 ${isLight ? "border-t border-gray-200" : "border-t border-white/10"
              }`}
          >
            <p
              className={`mb-3 text-xs font-semibold uppercase tracking-[0.25em] ${isLight ? "text-gray-600" : "text-neutral-400"
                }`}
            >
              Social
            </p>
            <div
              ref={socialIconsRef}
              className="flex flex-wrap gap-4 text-lg text-white"
            >
              <SocialIcon href="https://github.com/Rupakrc9776" isLight={isLight}>
                <FaGithub />
              </SocialIcon>
              <SocialIcon href="https://www.linkedin.com/in/rupak-chatterjee-293bba2a6/" isLight={isLight}>
                <FaLinkedin />
              </SocialIcon>
              <SocialIcon href="https://x.com/RupakRC97" isLight={isLight}>
                <FaTwitter />
              </SocialIcon>
              <SocialIcon href={`mailto:${CONTACT_EMAIL}`} isLight={isLight}>
                <FaEnvelope />
              </SocialIcon>
            </div>
          </div>
        </motion.div>

        {/* right: brighter, static bordered form */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          {/* static gradient border, no rotation */}
          <div className="pointer-events-none absolute -inset-[2px] rounded-[22px] bg-[linear-gradient(135deg,#22d3ee,#a855f7,#ec4899)] opacity-80" />
          {/* inner card – much lighter for readability */}
          <div
            className={`relative rounded-[18px] p-6 sm:p-8 backdrop-blur-2xl ${isLight
              ? "bg-white border border-gray-200 shadow-2xl"
              : "border border-white/20 bg-white/15 shadow-[0_18px_60px_rgba(0,0,0,0.75)]"
              }`}
          >
            <h3
              className={`text-2xl font-semibold ${isLight ? "text-gray-900" : "text-white"
                }`}
            >
              Send a message
            </h3>

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              encType="multipart/form-data"
              className="mt-6 space-y-5"
            >
              <InputField
                label="Name"
                name="user_name"
                type="text"
                placeholder="Your name"
                isLight={isLight}
              />
              <InputField
                label="Email"
                name="user_email"
                type="email"
                placeholder="you@example.com"
                isLight={isLight}
              />
              <InputField
                label="Subject (optional)"
                name="subject"
                type="text"
                placeholder="What can I help with?"
                isLight={isLight}
              />
              <TextareaField
                label="Message"
                name="message"
                placeholder="Tell me about your idea..."
                isLight={isLight}
              />

              <div className="space-y-1">
                <label
                  htmlFor="contact-file"
                  className={`text-xs font-medium uppercase tracking-[0.2em] ${isLight ? "text-gray-600" : "text-neutral-300"}`}
                >
                  Attachment (optional)
                </label>
                <div
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault()
                    selectFile(event.dataTransfer.files[0])
                  }}
                  className={`rounded-xl border border-dashed p-4 transition ${isLight ? "border-gray-300 bg-gray-50" : "border-white/20 bg-white/5"}`}
                >
                  <input
                    ref={fileInputRef}
                    id="contact-file"
                    type="file"
                    accept={ACCEPTED_FILE_EXTENSIONS}
                    className="sr-only"
                    onChange={(event) => selectFile(event.target.files?.[0])}
                  />
                  {selectedFile ? (
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className={`min-w-0 truncate ${isLight ? "text-gray-700" : "text-neutral-200"}`}>
                        {selectedFile.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null)
                          if (fileInputRef.current) fileInputRef.current.value = ""
                        }}
                        aria-label="Remove selected file"
                        className="shrink-0 rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
                      >
                        <FaTimes />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div className={`flex min-w-0 items-center gap-3 text-sm ${isLight ? "text-gray-600" : "text-neutral-300"}`}>
                        <FaUpload className="shrink-0 text-cyan-400" />
                        <span>Drop a file here or browse</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition ${isLight ? "border-gray-300 text-gray-700 hover:border-cyan-500 hover:text-cyan-600" : "border-white/20 text-neutral-200 hover:border-cyan-400 hover:text-cyan-300"}`}
                      >
                        Browse Files
                      </button>
                    </div>
                  )}
                </div>
                <input
                  name="botcheck"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
              </div>

              <AnimatePresence mode="wait">
                {status === "success" && (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300"
                  >
                    Message sent! You&apos;ll hear back soon.
                  </motion.div>
                )}
                {status === "error" && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
                  >
                    Something went wrong. Please try again or email directly.
                  </motion.div>
                )}
                {status === "sending" && (
                  <motion.div
                    key="sending"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="rounded-xl border border-yellow-400/40 bg-yellow-500/10 px-3 py-2 text-sm text-yellow-200"
                  >
                    Sending your message...
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                whileTap={!isSubmitting ? { scale: 0.97 } : {}}
                className={`mt-2 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] transition ${isSubmitting
                  ? "cursor-not-allowed bg-neutral-300 text-neutral-800"
                  : "bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-cyan-500/25 hover:shadow-purple-500/40"
                  }`}
              >
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Sending
                  </>
                ) : (
                  <>
                    Send
                    <span>↗</span>
                  </>
                )}
              </motion.button>
            </form>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed right-4 top-4 z-[10000] rounded-xl border px-4 py-3 text-sm font-semibold shadow-xl ${toast.type === "success"
              ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              : "border-red-400/40 bg-red-500/15 text-red-700 dark:text-red-300"
              }`}
            role="status"
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* local styles for particles + toast */}
      <style>{`
        .floating-notification {
          position: fixed;
          top: 16px;
          right: 16px;
          padding: 10px 18px;
          border-radius: 999px;
          background: linear-gradient(135deg, #22d3ee, #a855f7);
          color: #fff;
          font-size: 0.8rem;
          font-weight: 600;
          z-index: 9999;
          backdrop-filter: blur(10px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.35);
        }
        .particle {
          box-shadow: 0 0 8px rgba(34,211,238,0.8);
        }
        @media (max-width: 640px) {
          .floating-notification {
            left: 12px;
            right: 12px;
            text-align: center;
          }
        }
      `}</style>
    </section>
  )
}

/* sub components */

function InfoCard(props: {
  icon: React.ReactNode
  label: string
  pillColor: string
  children: React.ReactNode
  isLight: boolean
}) {
  const { icon, label, pillColor, children, isLight } = props
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.25 }}
      className={`rounded-2xl p-4 backdrop-blur-xl ${isLight
        ? "bg-white border border-gray-200"
        : "bg-white/5 border border-white/10"
        }`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr ${pillColor} text-white shadow-lg shadow-black/40`}
        >
          {icon}
        </div>
        <div>
          <p
            className={`text-xs uppercase tracking-[0.25em] ${isLight
              ? "text-gray-600"
              : "text-neutral-400"
              }`}
          >
            {label}
          </p>
          {children}
        </div>
      </div>
    </motion.div>
  )
}

function SocialIcon({
  href,
  children,
  isLight,
}: {
  href: string
  children: React.ReactNode
  isLight: boolean
}) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.15, y: -4 }}
      whileTap={{ scale: 0.95 }}
      className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm transition-all ${isLight
        ? "bg-white border border-gray-300 text-gray-800 hover:border-cyan-500 hover:text-cyan-600"
        : "bg-white/5 border border-white/10 text-white hover:border-cyan-400/60 hover:text-cyan-300"
        }`}
    >
      {children}
    </motion.a>
  )
}

function InputField(props: {
  label: string
  name: string
  type: string
  placeholder: string
  isLight?: boolean
}) {
  const { label, name, type, placeholder, isLight = false } = props
  const localIsLight = isLight
  const id = `field-${name}`

  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className={`text-xs font-medium uppercase tracking-[0.2em] ${localIsLight ? "text-gray-600" : "text-neutral-300"}`}
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required
        placeholder={placeholder}
        className={`w-full rounded-xl px-3 py-3 text-sm outline-none transition ${localIsLight
          ? "border border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
          : "border border-white/20 bg-white/20 text-white placeholder-neutral-300 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
          }`}
      />
    </div>
  )
}

function TextareaField(props: {
  label: string
  name: string
  placeholder: string
  isLight?: boolean
}) {
  const { label, name, placeholder, isLight = false } = props
  const localIsLight = isLight
  const id = `field-${name}`

  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className={`text-xs font-medium uppercase tracking-[0.2em] ${localIsLight ? "text-gray-600" : "text-neutral-300"}`}
      >
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        required
        placeholder={placeholder}
        rows={5}
        className={`w-full resize-none rounded-xl border px-3 py-3 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 ${localIsLight ? "border-gray-200 bg-white text-gray-900 placeholder-gray-500" : "border-white/20 bg-white/20 text-white placeholder-neutral-300"}`}
      />
    </div>
  )
}
