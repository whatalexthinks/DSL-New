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
type HoverSliderProps = {}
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
		description: "Bridging brand strategy with client success",
		imageUrl:
			"https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Alex-permut.jpg-f8TTuTdb5lbA8bTwFiNGOFcWMBSo9k.jpeg",
	},
	{
		id: "brian",
		name: "Brian Permut",
		description: "Engineer of scalable software and automation",
		imageUrl:
			"https://hebbkx1anhila5yf.public.blob.vercel-storage.com/brian-permut.jpg-HB695ikHYz645dZqtn0vurNvNcsG9k.jpeg",
	},
	{
		id: "sanket",
		name: "Sanket Deshpande",
		description: "Translating ML research into production systems",
		imageUrl:
			"https://hebbkx1anhila5yf.public.blob.vercel-storage.com/SanketTeamPhoto.jpg-pB1HDpMGETMMprJvwkt2ZAJUuW5DlZ.jpeg",
	},
	{
		id: "salim",
		name: "Salim Masmoudi",
		description: "Merging vision, intelligence, and automation at scale",
		imageUrl:
			"https://hebbkx1anhila5yf.public.blob.vercel-storage.com/SalimTeamPhoto.jpg-psNIqhVj7nwZ77Kkx6SFZul39i6Bsk.jpeg",
	},
]

export function HoverSliderDemo() {
	return (
		<HoverSlider className="w-full h-full flex items-center justify-center p-6 md:px-12 bg-transparent text-white">
			<div className="grid grid-cols-1 md:grid-cols-[520px_1fr] items-center gap-8 md:gap-16 max-w-[1100px] mx-auto">
				<div className="flex flex-col justify-center space-y-4 md:space-y-6 order-2 md:order-1 items-start md:items-start">
					{TEAM_MEMBERS.map((member, index) => (
						<motion.div
							key={member.name}
							className="cursor-pointer"
							whileHover={{ x: 8 }}
							transition={{ type: "spring", stiffness: 400, damping: 25 }}
						>
							<TextStaggerHover
								index={index}
								className="text-[clamp(18px,5vw,28px)] md:text-[clamp(22px,2.6vw,36px)] font-bold uppercase tracking-tight block text-white"
								text={member.name}
							/>
						</motion.div>
					))}
				</div>
				<div className="flex flex-col order-1 md:order-2">
					<HoverSliderImageWrap>
						{TEAM_MEMBERS.map((member, index) => (
							<div key={member.id} className="">
								<HoverSliderImage
									index={index}
									imageUrl={member.imageUrl}
									src={member.imageUrl}
									alt={`${member.name} - ${member.role}`}
									className="w-full h-auto max-h-[360px] md:max-h-[460px] object-cover rounded-xl shadow-2xl"
									loading="eager"
									decoding="async"
								/>
							</div>
						))}
					</HoverSliderImageWrap>
					<div className="mt-3 relative min-h-[3.2rem] md:min-h-[4.2rem] overflow-hidden text-center px-2">
						{TEAM_MEMBERS.map((member, index) => (
							<HoverSliderContext.Consumer key={member.id}>
								{(context) => (
									<motion.div
										className="absolute inset-0 text-xs md:text-sm text-white whitespace-normal break-words"
										initial={{ y: 10, opacity: 0 }}
										animate={context?.activeSlide === index ? { y: 0, opacity: 1 } : { y: -10, opacity: 0 }}
										transition={{
											type: "spring",
											stiffness: 400,
											damping: 25,
											opacity: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] },
										}}
									>
										{member.description.split("").map((char, charIndex) => (
											<motion.span
												key={charIndex}
												initial={{ opacity: 0, y: 3 }}
												animate={context?.activeSlide === index ? { opacity: 1, y: 0 } : { opacity: 0, y: 3 }}
												transition={{
													delay: charIndex * 0.008,
													duration: 0.25,
													ease: [0.25, 0.46, 0.45, 0.94],
												}}
											>
											{char}
											</motion.span>
										))}
									</motion.div>
								)}
							</HoverSliderContext.Consumer>
						))}
					</div>
				</div>
			</div>
		</HoverSlider>
	)
}


