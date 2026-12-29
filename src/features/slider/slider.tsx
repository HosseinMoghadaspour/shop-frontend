import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpLeft, ImageOff, RefreshCw } from "lucide-react";
import { getApiAssetUrl } from "@/lib/api-url";
import { getSliders } from "@/services/sliders.api";

export function Slider() {
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [autoplay] = useState(() =>
    Autoplay({ delay: 5200, stopOnInteraction: false, stopOnMouseEnter: true }),
  );

  const slidersQuery = useQuery({
    queryKey: ["sliders", "public"],
    queryFn: getSliders,
    staleTime: 1000 * 60 * 5,
  });

  const slides = (slidersQuery.data ?? []).filter((slide) =>
    Boolean(slide?.Status && slide?.UrlImage?.trim()),
  );

  useEffect(() => {
    if (!api) return;

    const updateSelectedIndex = () => setSelectedIndex(api.selectedScrollSnap());
    updateSelectedIndex();
    api.on("select", updateSelectedIndex);
    api.on("reInit", updateSelectedIndex);

    return () => {
      api.off("select", updateSelectedIndex);
      api.off("reInit", updateSelectedIndex);
    };
  }, [api, slides.length]);

  if (slidersQuery.isLoading) {
    return (
      <section
        className="relative w-full overflow-hidden rounded-[1.5rem] sm:rounded-[2.25rem]"
        aria-label="در حال بارگذاری بنرها"
      >
        <Skeleton className="aspect-[16/10] w-full rounded-[1.5rem] bg-gradient-to-bl from-blue-100 via-blue-50 to-indigo-100 sm:aspect-[16/7] sm:rounded-[2.25rem] lg:aspect-[16/6]" />
      </section>
    );
  }

  if (slidersQuery.isError) {
    return (
      <section className="relative w-full" aria-label="بنرهای فروشگاه">
        <div className="flex aspect-[16/9] max-h-[360px] w-full flex-col items-center justify-center gap-3 rounded-[1.5rem] border border-dashed border-primary/20 bg-gradient-to-bl from-blue-50 to-indigo-50/50 p-8 text-center sm:aspect-[16/6] sm:rounded-[2.25rem]">
          <ImageOff className="size-9 text-primary/40" />
          <p className="text-sm font-medium text-muted-foreground">
            دریافت بنرهای فروشگاه با مشکل مواجه شد.
          </p>
          <Button variant="outline" size="sm" onClick={() => void slidersQuery.refetch()}>
            <RefreshCw className="me-2 size-4" />
            تلاش مجدد
          </Button>
        </div>
      </section>
    );
  }

  if (slides.length === 0) return null;

  return (
    <section dir="rtl" className="relative w-full" aria-label="بنرهای فروشگاه">
      <Carousel
        setApi={setApi}
        plugins={[autoplay]}
        opts={{ loop: slides.length > 1, align: "start", direction: "rtl" }}
        className="group relative overflow-hidden rounded-[1.5rem] shadow-float ring-1 ring-blue-950/10 sm:rounded-[2.25rem]"
      >
        <CarouselContent>
          {slides.map((slide) => {
            const imageUrl = getApiAssetUrl(slide.UrlImage);
            const buttonText = slide.DescBut?.trim() ?? "";
            const buttonUrl = slide.UrlSend?.trim() ?? "";
            const hasButton = Boolean(buttonText && buttonUrl);
            const isValidColor = Boolean(
              slide.ButtonColor && /^#[0-9a-fA-F]{6}$/.test(slide.ButtonColor),
            );

            return (
              <CarouselItem key={slide.RowID} className="basis-full">
                <article className="relative isolate aspect-[16/10] overflow-hidden bg-gradient-to-bl from-[#071a66] via-[#1340d8] to-[#3272ff] sm:aspect-[16/7] lg:aspect-[16/6]">
                  <img
                    src={imageUrl}
                    alt={slide.DescImage?.trim() || "بنر فروشگاه"}
                    className="absolute inset-0 size-full object-cover"
                    fetchPriority="high"
                    onError={(event) => {
                      event.currentTarget.style.visibility = "hidden";
                    }}
                  />

                  {/* پوشش گرادیانی برای خوانایی متن */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-slate-950/70 via-slate-950/25 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-950/45 to-transparent" />

                  <div className="relative z-10 flex h-full items-end sm:items-center">
                    <div className="w-full max-w-[92%] space-y-2 p-5 pb-10 text-white sm:max-w-[60%] sm:space-y-3 sm:p-8 lg:max-w-[54%] lg:p-12">
                      {slide.DescImage?.trim() && (
                        <h2 className="line-clamp-2 text-lg font-black leading-8 drop-shadow-md sm:text-2xl sm:leading-[2.4rem] lg:text-[2rem]">
                          {slide.DescImage}
                        </h2>
                      )}

                      {slide.Description?.trim() && (
                        <p className="line-clamp-2 max-w-xl text-xs leading-6 text-white/90 drop-shadow sm:text-sm sm:leading-7 lg:text-[15px]">
                          {slide.Description}
                        </p>
                      )}

                      {hasButton && (
                        <a
                          href={buttonUrl}
                          className={`mt-1 inline-flex h-10 items-center justify-center rounded-2xl px-4 text-xs font-extrabold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl sm:mt-2 sm:h-11 sm:px-5 sm:text-sm ${
                            isValidColor ? "text-white" : "bg-white text-primary"
                          }`}
                          style={{
                            backgroundColor: isValidColor ? slide.ButtonColor! : undefined,
                          }}
                        >
                          {buttonText}
                          <ArrowUpLeft className="ms-2 size-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </CarouselItem>
            );
          })}
        </CarouselContent>

        {slides.length > 1 && (
          <>
            <CarouselPrevious
              aria-label="بنر قبلی"
              className="start-3 top-auto bottom-4 z-20 hidden size-10 translate-y-0 border-white/25 bg-white/15 text-white shadow-lg backdrop-blur-md transition hover:bg-white hover:text-primary sm:flex sm:bottom-6 sm:start-5"
            />
            <CarouselNext
              aria-label="بنر بعدی"
              className="end-3 top-auto bottom-4 z-20 hidden size-10 translate-y-0 border-white/25 bg-white/15 text-white shadow-lg backdrop-blur-md transition hover:bg-white hover:text-primary sm:flex sm:bottom-6 sm:end-5"
            />

            <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-center gap-1.5 sm:bottom-6">
              {slides.map((slide, index) => (
                <button
                  key={slide.RowID}
                  type="button"
                  aria-label={`رفتن به بنر ${index + 1}`}
                  aria-current={selectedIndex === index ? "true" : undefined}
                  onClick={() => api?.scrollTo(index)}
                  className={`h-1.5 rounded-full transition-all duration-300 sm:h-2 ${
                    selectedIndex === index
                      ? "w-7 bg-white shadow sm:w-9"
                      : "w-1.5 bg-white/55 hover:bg-white/90 sm:w-2"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </Carousel>
    </section>
  );
}

export default Slider;
