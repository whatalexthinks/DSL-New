"use client"

import * as React from "react"
import { type HTMLMotionProps, MotionConfig, motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface TextStaggerHoverProps {
	text: string
	index: number
}
interface HoverSliderImageProps {
	index: number
	imageUrl: string
}
type HoverSliderProps = Record<string, never>
interface HoverSliderContextValue {
	activeSlide: number
	changeSlide: (index: number) => void
}
function splitText(text: string) {
	const words = text.split(" ").map((word) => word.concat(" "))
	const characters = words.flatMap((word) => word.split(""))

	return {
		words,
		characters,
	}
}

const HoverSliderContext = React.createContext<HoverSliderContextValue | undefined>(undefined)
function useHoverSliderContext() {
	const context = React.useContext(HoverSliderContext)
	if (context === undefined) {
		throw new Error("useHoverSliderContext must be used within a HoverSliderProvider")
	}
	return context
}

export const HoverSlider = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement> & HoverSliderProps>(
	({ children, className, ...props }, ref) => {
		const [activeSlide, setActiveSlide] = React.useState<number>(0)
		const changeSlide = React.useCallback((index: number) => setActiveSlide(index), [setActiveSlide])
		return (
			<HoverSliderContext.Provider value={{ activeSlide, changeSlide }}>
				<div className={className}>{children}</div>
			</HoverSliderContext.Provider>
		)
	},
)
HoverSlider.displayName = "HoverSlider"

const WordStaggerHover = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
	({ children, className, ...props }, ref) => {
		return (
			<span className={cn("relative inline-block origin-bottom overflow-hidden")} {...props}>
				{children}
			</span>
		)
	},
)
WordStaggerHover.displayName = "WordStaggerHover"

export const TextStaggerHover = React.forwardRef<
	HTMLElement,
	React.HTMLAttributes<HTMLElement> & TextStaggerHoverProps
>(({ text, index, children, className, ...props }, ref) => {
	const { activeSlide, changeSlide } = useHoverSliderContext()
	const { characters } = splitText(text)
	const isActive = activeSlide === index
	const handleMouse = () => changeSlide(index)
	return (
		<span
			className={cn("relative inline-block origin-bottom overflow-hidden", className)}
			{...props}
			ref={ref}
			onMouseEnter={handleMouse}
		>
			{characters.map((char, index) => (
				<span key={`${char}-${index}`} className="relative inline-block overflow-hidden">
					<MotionConfig
						transition={{
							delay: index * 0.01,
							duration: 0.3,
							ease: [0.25, 0.46, 0.45, 0.94],
						}}
					>
						<motion.span
							className="inline-block"
							initial={{ y: "0%", scale: 1, filter: "blur(0px)", opacity: 0.3 }}
							animate={
								isActive
									? { y: "-120%", scale: 0.8, filter: "blur(2px)", opacity: 0 }
								: { y: "0%", scale: 1, filter: "blur(0px)", opacity: 0.3 }
							}
						>
							{char}
							{char === " " && index < characters.length - 1 && <>&nbsp;</>}
						</motion.span>

						<motion.span
							className="absolute left-0 top-0 inline-block"
							initial={{ y: "120%", scale: 1.1, filter: "blur(1px)", opacity: 0 }}
							animate={
								isActive
									? { y: "0%", scale: 1, filter: "blur(0px)", opacity: 1 }
								: { y: "120%", scale: 1.1, filter: "blur(1px)", opacity: 0 }
							}
							transition={{
								delay: index * 0.01,
								duration: 0.4,
								ease: [0.25, 0.46, 0.45, 0.94],
								scale: { type: "spring", stiffness: 300, damping: 25 },
							}}
						>
							{char}
						</motion.span>
					</MotionConfig>
				</span>
			))}
		</span>
	)
})
TextStaggerHover.displayName = "TextStaggerHover"

export const clipPathVariants = {
	visible: {
		clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
		scale: 1,
		opacity: 1,
		filter: "blur(0px) brightness(1)",
	},
	hidden: {
		clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0px)",
		scale: 1.05,
		opacity: 0.7,
		filter: "blur(1px) brightness(0.9)",
	},
}

export const HoverSliderImageWrap = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
	({ className, ...props }, ref) => {
		return (
			<div
				ref={ref}
				className={cn(
					"grid overflow-hidden [&>*]:col-start-1 [&>*]:col-end-1 [&>*]:row-start-1 [&>*]:row-end-1 [&>*]:size-full",
					className,
				)}
				{...props}
			/>
		)
	},
)
HoverSliderImageWrap.displayName = "HoverSliderImageWrap"

export const HoverSliderImage = React.forwardRef<HTMLImageElement, HTMLMotionProps<"img"> & HoverSliderImageProps>(
	({ index, imageUrl, children, className, ...props }, ref) => {
		const { activeSlide } = useHoverSliderContext()
		return (
			<motion.img
				className={cn("inline-block align-middle", className)}
				transition={{
					ease: [0.25, 0.46, 0.45, 0.94],
					duration: 0.6,
					scale: { type: "spring", stiffness: 200, damping: 20 },
					opacity: { duration: 0.4 },
					filter: { duration: 0.3 },
				}}
				variants={clipPathVariants}
				animate={activeSlide === index ? "visible" : "hidden"}
				whileHover={activeSlide === index ? { scale: 1.02 } : {}}
				ref={ref}
				{...props}
			/>
		)
	},
)
HoverSliderImage.displayName = "HoverSliderImage"

const TEAM_MEMBERS = [
	{
		id: "alexander",
		name: "Alexander Permut",
		role: "Brand & Client Strategy",
		description: "Leads client relationships and brand strategy, translating business goals into project roadmaps",
		bio: "With a background in business development and creative direction, Alexander bridges the gap between client vision and technical execution. He ensures every engagement starts with clear objectives and delivers measurable value.",
		linkedIn: "https://www.linkedin.com/in/alexanderpermut/",
		imageUrl:
			"https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Alex-permut.jpg-f8TTuTdb5lbA8bTwFiNGOFcWMBSo9k.jpeg",
	},
	{
		id: "brian",
		name: "Brian Permut",
		role: "Software Engineering Lead",
		description: "Architects full-stack systems and automation pipelines across web, mobile, and cloud infrastructure",
		bio: "A full-stack engineer with deep expertise in Next.js, Node, and cloud-native architecture. Brian leads technical delivery, designing systems that scale from prototype to production with CI/CD, observability, and security built in.",
		linkedIn: "https://www.linkedin.com/in/brianpermut/",
		imageUrl:
			"https://hebbkx1anhila5yf.public.blob.vercel-storage.com/brian-permut.jpg-HB695ikHYz645dZqtn0vurNvNcsG9k.jpeg",
	},
	{
		id: "sanket",
		name: "Sanket Deshpande",
		role: "Machine Learning Engineer",
		description: "Builds production ML systems including NLP, forecasting models, and retrieval-augmented generation",
		bio: "Sanket specializes in deploying ML at scale — from RAG pipelines and LLM fine-tuning to real-time forecasting models. He brings academic rigor and production pragmatism to every AI system DSL ships.",
		linkedIn: "https://www.linkedin.com/in/sanketdeshpande/",
		imageUrl:
			"https://hebbkx1anhila5yf.public.blob.vercel-storage.com/SanketTeamPhoto.jpg-pB1HDpMGETMMprJvwkt2ZAJUuW5DlZ.jpeg",
	},
	{
		id: "open-role",
		name: "Your Name Here",
		role: "Next Team Member",
		description: "We're growing — if you build at the intersection of AI, automation, and great software, let's talk",
		bio: "We're looking for engineers, designers, and technical leaders who want to build world-class software. If that sounds like you, reach out.",
		linkedIn: "mailto:hello@digitalstudiolabs.com",
		imageUrl:
			"https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&h=800&q=80",
	},
]

const LinkedInIcon = () => (
	<svg className="w-[14px] h-[14px]" viewBox="0 0 24 24" fill="currentColor">
		<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
	</svg>
)

export function HoverSliderDemo() {
	const [expandedBio, setExpandedBio] = React.useState<number | null>(null)

	return (
		<HoverSlider className="w-full h-full flex items-center justify-center p-4 md:px-10 bg-transparent text-white">
			<div className="grid grid-cols-1 md:grid-cols-[440px_1fr] items-center gap-8 md:gap-14 max-w-[1020px] mx-auto">
				{/* Names column */}
				<div className="flex flex-col justify-center space-y-5 md:space-y-7 order-2 md:order-1 items-start">
					{TEAM_MEMBERS.map((member, index) => (
						<motion.div
							key={member.name}
							className="cursor-pointer"
							whileHover={{ x: 6 }}
							transition={{ type: "spring", stiffness: 400, damping: 25 }}
						>
							<TextStaggerHover
								index={index}
								className={cn(
									"text-[clamp(18px,5vw,28px)] md:text-[clamp(20px,2.4vw,32px)] font-light uppercase tracking-[0.04em] block",
									member.id === "open-role" ? "text-white/50" : "text-white"
								)}
								text={member.name}
							/>
						</motion.div>
					))}
				</div>

				{/* Image + info column */}
				<div className="flex flex-col order-1 md:order-2">
					{/* Image with LinkedIn overlay */}
					<div className="relative">
						<HoverSliderImageWrap>
							{TEAM_MEMBERS.map((member, index) => (
								<div key={member.id}>
									<HoverSliderImage
										index={index}
										imageUrl={member.imageUrl}
										src={member.imageUrl}
										alt={`${member.name} - ${member.role}`}
										className={cn(
											"w-full h-auto max-h-[320px] md:max-h-[400px] object-cover rounded-lg",
											member.id === "open-role" ? "grayscale opacity-70" : ""
										)}
										loading="eager"
										decoding="async"
									/>
								</div>
							))}
						</HoverSliderImageWrap>

						{/* LinkedIn icon — floats at bottom-right of image */}
						{TEAM_MEMBERS.map((member, index) => (
							<HoverSliderContext.Consumer key={`li-${member.id}`}>
								{(context) => (
									<motion.a
										href={member.linkedIn}
										target={member.id === "open-role" ? undefined : "_blank"}
										rel="noopener noreferrer"
										className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white/70 hover:text-white hover:bg-black/60 transition-all duration-300 z-10"
										initial={{ opacity: 0, scale: 0.8 }}
										animate={context?.activeSlide === index
											? { opacity: 1, scale: 1 }
											: { opacity: 0, scale: 0.8 }
										}
										transition={{ duration: 0.3 }}
										style={{ pointerEvents: context?.activeSlide === index ? "auto" : "none" }}
									>
										<LinkedInIcon />
									</motion.a>
								)}
							</HoverSliderContext.Consumer>
						))}
					</div>

					{/* Role + description + expandable bio */}
					<div className="mt-3 relative min-h-[4.5rem] md:min-h-[5.5rem] overflow-visible text-center px-2">
						{TEAM_MEMBERS.map((member, index) => (
							<HoverSliderContext.Consumer key={member.id}>
								{(context) => {
									const isActive = context?.activeSlide === index
									const isBioOpen = expandedBio === index && isActive
									return (
										<motion.div
											className="absolute inset-x-0 top-0 whitespace-normal break-words"
											initial={{ y: 8, opacity: 0 }}
											animate={isActive ? { y: 0, opacity: 1 } : { y: -8, opacity: 0 }}
											transition={{
												type: "spring",
												stiffness: 400,
												damping: 25,
												opacity: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] },
											}}
										>
											<div className="text-[11px] md:text-[12px] font-normal text-white/70 tracking-[0.1em] uppercase mb-1">
												{member.role}
											</div>
											<div className="text-[11px] md:text-[12px] text-white/40 font-light leading-[1.5] mb-1.5">
												{member.description}
											</div>

											{/* Expand/collapse bio toggle */}
											<button
												onClick={() => setExpandedBio(isBioOpen ? null : index)}
												className="text-[10px] md:text-[11px] text-white/30 hover:text-white/60 transition-colors duration-300 tracking-[0.06em] uppercase font-light"
											>
												{isBioOpen ? "– less" : "+ bio"}
											</button>

											{/* Bio panel — slides open */}
											<motion.div
												className="overflow-hidden"
												initial={false}
												animate={{ height: isBioOpen ? "auto" : 0, opacity: isBioOpen ? 1 : 0 }}
												transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
											>
												<p className="text-[11px] md:text-[12px] text-white/50 font-light leading-[1.6] mt-2 max-w-[400px] mx-auto">
													{member.bio}
												</p>
											</motion.div>
										</motion.div>
									)
								}}
							</HoverSliderContext.Consumer>
						))}
					</div>
				</div>
			</div>
		</HoverSlider>
	)
}


