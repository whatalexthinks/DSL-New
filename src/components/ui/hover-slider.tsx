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
}
interface HoverSliderVideoProps {
	index: number
	videoUrl: string
	isVisible: boolean
}
type HoverSliderProps = { children?: React.ReactNode }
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

export const HoverSlider = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & HoverSliderProps>(
	({ children, className }, ref) => {
		const [activeSlide, setActiveSlide] = React.useState<number>(0)
		const changeSlide = React.useCallback((index: number) => setActiveSlide(index), [setActiveSlide])
		return (
			<HoverSliderContext.Provider value={{ activeSlide, changeSlide }}>
				<div ref={ref} className={className}>
					{children}
				</div>
			</HoverSliderContext.Provider>
		)
	},
)
HoverSlider.displayName = "HoverSlider"

const WordStaggerHover = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
	({ children, ...props }, ref) => {
		return (
			<span ref={ref} className={cn("relative inline-block origin-bottom overflow-hidden")} {...props}>
				{children}
			</span>
		)
	},
)
WordStaggerHover.displayName = "WordStaggerHover"

export const TextStaggerHover = React.forwardRef<
	HTMLElement,
	React.HTMLAttributes<HTMLElement> & TextStaggerHoverProps
>(({ text, index, className, ...props }, ref) => {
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
	({ index, className, ...props }, ref) => {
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

function assignVideoRef(
	ref: React.ForwardedRef<HTMLVideoElement>,
	node: HTMLVideoElement | null,
	internal: React.MutableRefObject<HTMLVideoElement | null>,
) {
	internal.current = node
	if (typeof ref === "function") {
		ref(node)
	} else if (ref) {
		ref.current = node
	}
}

export const HoverSliderVideo = React.forwardRef<HTMLVideoElement, HTMLMotionProps<"video"> & HoverSliderVideoProps>(
	({ index, videoUrl, isVisible, className, ...props }, ref) => {
		const { activeSlide } = useHoverSliderContext()
		const show = activeSlide === index && isVisible
		const internalRef = React.useRef<HTMLVideoElement | null>(null)

		const setRefs = React.useCallback(
			(node: HTMLVideoElement | null) => {
				assignVideoRef(ref, node, internalRef)
			},
			[ref],
		)

		const tryPlay = React.useCallback(() => {
			const el = internalRef.current
			if (!el || !show) return
			void el.play().catch(() => {})
		}, [show])

		React.useEffect(() => {
			const el = internalRef.current
			if (!el) return
			if (show) {
				void el.play().catch(() => {})
			} else {
				el.pause()
				el.currentTime = 0
			}
		}, [show])

		return (
			<motion.video
				className={cn(
					"absolute inset-0 z-[1] w-full h-full object-cover pointer-events-none",
					className,
				)}
				transition={{ duration: 0.35, ease: "easeInOut" }}
				animate={{ opacity: show ? 1 : 0 }}
				src={videoUrl}
				ref={setRefs}
				onCanPlay={tryPlay}
				{...props}
			/>
		)
	},
)
HoverSliderVideo.displayName = "HoverSliderVideo"

const TEAM_MEMBERS = [
	{
		id: "alexander",
		name: "Alexander Permut",
		role: "Brand & Client Strategy",
		description: "",
		bio: "Alex leads client relationships and brand strategy at DSL. He has led large-scale, high-stakes programs across industries and brings that same discipline to every engagement: clear objectives, trusted partnerships, and outcomes that last. He bridges client vision and technical execution so we build the right thing, the right way.",
		linkedIn: "https://www.linkedin.com/in/alexanderpermut/",
		imageUrl: "https://res.cloudinary.com/dsdfgoqow/image/upload/v1774000851/Alex-permut-3_2_xgmefn.jpg",
		hoverVideoUrl: "https://res.cloudinary.com/dsdfgoqow/video/upload/f_mp4,q_auto/v1774264706/Alex-skele-blk_mcvowz.mov",
	},
	{
		id: "brian",
		name: "Brian Permut",
		role: "Software Engineering Lead",
		description: "",
		bio: "Brian leads our engineering practice, architecting full-stack systems and automation pipelines across web, mobile, and cloud. With deep expertise in Next.js, Node, and cloud-native architecture, he designs systems that scale from prototype to production with CI/CD, observability, and security built in.",
		linkedIn: "https://www.linkedin.com/in/brianpermut/",
		imageUrl: "https://res.cloudinary.com/dsdfgoqow/image/upload/v1774000573/brian-permut-2_x6sq99.jpg",
	},
	{
		id: "sanket",
		name: "Sanket Deshpande",
		role: "Machine Learning Engineer",
		description: "",
		bio: "Sanket is our machine learning engineer. He builds production ML systems, from NLP and forecasting models to retrieval-augmented generation, and brings academic rigor and production pragmatism to every AI system we ship.",
		linkedIn: "https://www.linkedin.com/in/sanketdeshpande/",
		imageUrl: "https://res.cloudinary.com/dsdfgoqow/image/upload/v1774000574/Sanket_qktvq0.jpg",
	},
	{
		id: "connor",
		name: "Connor Harper",
		role: "Research Engineer",
		description: "",
		bio: "Connor is a PhD candidate in applied physics and a Principal Investigator on a Nuclear Science User Facilities award. He has engineered novel experimental techniques, built Monte Carlo simulation models, and led design and instrumentation work at national labs and in industry. He brings that same rigor to DSL’s R&D and prototyping.",
		linkedIn: "mailto:hello@digitalstudiolabs.com",
		imageUrl: "https://res.cloudinary.com/dsdfgoqow/image/upload/v1774000570/ConnorH-gen3-w_hat_ssecil.jpg",
	},
	{
		id: "max",
		name: "Max Vermesch",
		role: "Interactive Designer",
		description: "",
		bio: "Max is an interactive designer and specialist in the design and production of web experiences and interactive installations. With over a decade of experience across UX/UI design, full-stack web development, and creative coding, he helps DSL create projects at the intersection of design, technology, and user experience.",
		linkedIn: "mailto:hello@digitalstudiolabs.com",
		imageUrl: "https://res.cloudinary.com/dsdfgoqow/image/upload/v1774001509/Max-Vermesch-BW-Final_am3zp2.jpg",
	},
	{
		id: "peter",
		name: "Peter Razumovsky",
		role: "Growth Executive",
		description: "",
		bio: "At DSL, Peter shapes revenue architecture for global brands and digital leaders. He builds full-funnel growth systems that connect strategy, performance, and product. Transforming traditional marketing into a compounding growth function.",
		linkedIn: "mailto:hello@digitalstudiolabs.com",
		imageUrl: "https://res.cloudinary.com/dsdfgoqow/image/upload/v1774000579/Pete_dnhoqi.png",
		hoverVideoUrl:
			"https://res.cloudinary.com/dsdfgoqow/video/upload/f_mp4,q_auto/v1774264706/Peter-skeleton_exwi8z.mp4",
	},
	{
		id: "daniel",
		name: "Daniel Madey",
		role: "Marketing + Social Media",
		description: "",
		bio: "Dany is our in-house marketing and social media expert, specializing in content strategy, performance advertising, influencer partnerships. Using analytics-driven optimisation to boost traffic, leads, and brand awareness.",
		linkedIn: "mailto:hello@digitalstudiolabs.com",
		imageUrl: "https://res.cloudinary.com/dsdfgoqow/image/upload/v1774000571/19EC1BF4-D667-4A5E-AAEE-53365ACAED26_zs9xi5.jpg",
		hoverVideoUrl:
			"https://res.cloudinary.com/dsdfgoqow/video/upload/f_mp4,q_auto/v1774265502/Dany-skele_hpbkpq.mp4",
	},
]

const LinkedInIcon = () => (
	<svg className="w-[14px] h-[14px]" viewBox="0 0 24 24" fill="currentColor">
		<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
	</svg>
)

export function HoverSliderDemo() {
	const [isImageHovered, setIsImageHovered] = React.useState(false)
	const videoRefs = React.useRef<Record<string, HTMLVideoElement | null>>({})

	const handleImageHoverStart = React.useCallback(() => {
		setIsImageHovered(true)
	}, [])

	const handleImageHoverEnd = React.useCallback(() => {
		setIsImageHovered(false)
		for (const el of Object.values(videoRefs.current)) {
			if (!el) continue
			el.pause()
			el.currentTime = 0
		}
	}, [])

	return (
		<HoverSlider className="w-full h-full flex md:items-center justify-center p-0 md:p-4 md:px-10 bg-transparent text-white">
			{/* ── Desktop layout: names left, image right ── */}
			<div className="hidden md:grid md:grid-cols-[440px_1fr] items-center gap-14 max-w-[1020px] mx-auto">
				<div className="flex flex-col justify-center space-y-7 items-start">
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
									"text-[clamp(20px,2.4vw,32px)] font-light uppercase tracking-[0.04em] block",
									member.id === "open-role" ? "text-white/50" : "text-white"
								)}
								text={member.name}
							/>
						</motion.div>
					))}
				</div>

				<div className="flex flex-col">
					<div
						className="relative touch-manipulation"
						onPointerEnter={handleImageHoverStart}
						onPointerLeave={handleImageHoverEnd}
					>
						<HoverSliderImageWrap>
							{TEAM_MEMBERS.map((member, index) => (
								<HoverSliderContext.Consumer key={member.id}>
								{(ctx) => (
								<div
									className="relative"
									style={{ zIndex: ctx?.activeSlide === index ? 2 : 0 }}
								>
									<HoverSliderImage
										index={index}
										src={member.imageUrl}
										alt={`${member.name} - ${member.role}`}
										className={cn(
											"relative z-0 w-full aspect-square max-h-[500px] object-cover rounded-xl",
											member.id === "open-role" ? "grayscale opacity-70" : "",
											member.id === "connor" ? "object-[center_15%]" : "",
										)}
										loading="eager"
										decoding="async"
									/>
									{"hoverVideoUrl" in member && member.hoverVideoUrl ? (
										<HoverSliderVideo
											ref={(node) => {
												videoRefs.current[member.id] = node
											}}
											index={index}
											videoUrl={member.hoverVideoUrl}
											isVisible={isImageHovered}
											muted
											loop
											playsInline
											preload={isImageHovered ? "auto" : "metadata"}
											className="aspect-square max-h-[500px] rounded-xl"
											aria-hidden
										/>
									) : null}
								</div>
								)}
								</HoverSliderContext.Consumer>
							))}
						</HoverSliderImageWrap>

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

					<div className="mt-3 relative min-h-[8rem] overflow-visible text-center px-2">
						{TEAM_MEMBERS.map((member, index) => (
							<HoverSliderContext.Consumer key={member.id}>
								{(context) => {
									const isActive = context?.activeSlide === index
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
											<div className="text-[14px] font-normal text-white/80 tracking-[0.1em] uppercase mb-1">
												{member.role}
											</div>
											{member.description ? (
												<div className="text-[14px] text-white/60 font-light leading-[1.5] mb-1.5">
													{member.description}
												</div>
											) : null}
											<p className="text-[15px] text-white/60 font-light leading-[1.6] mt-2 max-w-[400px] mx-auto">
												{member.bio}
											</p>
										</motion.div>
									)
								}}
							</HoverSliderContext.Consumer>
						))}
					</div>
				</div>
			</div>

			{/* ── Mobile layout ── */}
			<div className="flex md:hidden flex-col w-full h-full overflow-hidden">
				{/* Image area — takes all space above the pill bar */}
				<div
					className="relative flex-1 min-h-0 overflow-hidden touch-manipulation"
					onPointerEnter={handleImageHoverStart}
					onPointerLeave={handleImageHoverEnd}
				>
					<HoverSliderImageWrap className="absolute inset-0">
						{TEAM_MEMBERS.map((member, index) => (
							<HoverSliderContext.Consumer key={`m-${member.id}`}>
							{(ctx) => (
							<div
								className="relative w-full h-full"
								style={{ zIndex: ctx?.activeSlide === index ? 2 : 0 }}
							>
								<HoverSliderImage
									index={index}
									src={member.imageUrl}
									alt={`${member.name} - ${member.role}`}
									className={cn(
										"w-full h-full object-cover object-top",
										member.id === "open-role" ? "grayscale opacity-70" : "",
										member.id === "connor" ? "object-[center_15%]" : "",
									)}
									loading="eager"
									decoding="async"
								/>
								{"hoverVideoUrl" in member && member.hoverVideoUrl ? (
									<HoverSliderVideo
										ref={(node) => {
											videoRefs.current[member.id] = node
										}}
										index={index}
										videoUrl={member.hoverVideoUrl}
										isVisible={isImageHovered}
										muted
										loop
										playsInline
										preload={isImageHovered ? "auto" : "metadata"}
										className="!absolute !inset-0 !w-full !h-full object-cover"
										aria-hidden
									/>
								) : null}
							</div>
							)}
							</HoverSliderContext.Consumer>
						))}
					</HoverSliderImageWrap>

					{/* Name + role overlay at bottom of image */}
					{TEAM_MEMBERS.map((member, index) => (
						<HoverSliderContext.Consumer key={`mo-${member.id}`}>
							{(ctx) => (
								<motion.div
									className="absolute bottom-0 left-0 right-0 px-5 pb-5 pt-24 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-10 pointer-events-none"
									initial={false}
									animate={ctx?.activeSlide === index ? { opacity: 1 } : { opacity: 0 }}
									transition={{ duration: 0.3 }}
								>
									<div className="flex items-end justify-between">
										<div>
											<div className="text-[24px] font-light text-white tracking-[0.01em] leading-tight">
												{member.name}
											</div>
											<div className="text-[11px] font-light text-white/50 tracking-[0.12em] uppercase mt-1.5">
												{member.role}
											</div>
										</div>
										<a
											href={member.linkedIn}
											target="_blank"
											rel="noopener noreferrer"
											className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white/60 pointer-events-auto shrink-0 ml-4"
										>
											<LinkedInIcon />
										</a>
									</div>
								</motion.div>
							)}
						</HoverSliderContext.Consumer>
					))}
				</div>

				{/* Pill bar — fixed at bottom */}
				<div className="shrink-0 bg-black py-3 px-3">
					<div className="flex items-center justify-center gap-2 overflow-x-auto scrollbar-hide">
						{TEAM_MEMBERS.map((member, index) => (
							<HoverSliderContext.Consumer key={`ms-${member.id}`}>
								{(ctx) => {
									const isActive = ctx?.activeSlide === index
									return (
										<button
											type="button"
											onClick={() => ctx?.changeSlide(index)}
											className={cn(
												"px-3 py-1.5 rounded-full text-[10px] tracking-[0.06em] uppercase transition-all duration-200 whitespace-nowrap pointer-events-auto",
												isActive
													? "bg-white text-black font-medium"
													: "text-white/40 font-light"
											)}
										>
											{member.name.split(" ")[0]}
										</button>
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


