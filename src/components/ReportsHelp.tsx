/**
 * Composant d'aide pour expliquer les graphiques et sections des rapports
 */

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  HelpCircle,
  BarChart3,
  PieChart,
  TrendingUp,
  Target,
} from "lucide-react";
import {
  sectionsDocumentation,
  chartInterpretationGuide,
  faq,
} from "@/lib/reportsDocumentation";

interface ReportsHelpProps {
  currentSection?: string;
}

export function ReportsHelp({ currentSection = "overview" }: ReportsHelpProps) {
  const [open, setOpen] = useState(false);

  const currentDoc = sectionsDocumentation.find(
    (doc) => doc.id === currentSection,
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="gap-2">
          <HelpCircle className="w-4 h-4" />
          Aide
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Guide des Rapports Chronolog
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue={currentSection} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="charts">Graphiques</TabsTrigger>
            <TabsTrigger value="metrics">Métriques</TabsTrigger>
            <TabsTrigger value="faq">FAQ</TabsTrigger>
          </TabsList>

          {/* Documentation des sections */}
          <TabsContent value="overview" className="space-y-6">
            {currentDoc && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-primary" />
                    {currentDoc.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Description</h4>
                    <p className="text-gray-600">{currentDoc.description}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Objectif</h4>
                    <p className="text-gray-600">{currentDoc.purpose}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Interprétation</h4>
                    <p className="text-gray-600">{currentDoc.interpretation}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">
                      Conseils d'utilisation
                    </h4>
                    <ul className="space-y-2">
                      {currentDoc.tips.map((tip, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                          <span className="text-gray-600">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {currentDoc.metrics.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3">Métriques incluses</h4>
                      <div className="grid gap-3">
                        {currentDoc.metrics.map((metric, index) => (
                          <div key={index} className="p-3 border rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline">{metric.name}</Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">
                              {metric.description}
                            </p>
                            <p className="text-xs text-gray-500">
                              <strong>Calcul:</strong> {metric.calculation}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Toutes les sections */}
            <div className="grid gap-4">
              {sectionsDocumentation.map((section) => (
                <Card key={section.id} className="border-l-4 border-l-primary">
                  <CardHeader>
                    <CardTitle className="text-lg">{section.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm">
                      {section.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Guide des graphiques */}
          <TabsContent value="charts" className="space-y-6">
            {Object.entries(chartInterpretationGuide).map(([key, guide]) => (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {key === "barCharts" && <BarChart3 className="w-5 h-5" />}
                    {key === "lineCharts" && <TrendingUp className="w-5 h-5" />}
                    {key === "progressBars" && <PieChart className="w-5 h-5" />}
                    {guide.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-gray-600">{guide.description}</p>

                  <div>
                    <h4 className="font-semibold mb-2">Comment les lire</h4>
                    <ul className="space-y-2">
                      {guide.howToRead.map((tip, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                          <span className="text-gray-600 text-sm">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Métriques détaillées */}
          <TabsContent value="metrics" className="space-y-6">
            <div className="grid gap-4">
              {sectionsDocumentation.map(
                (section) =>
                  section.metrics.length > 0 && (
                    <Card key={section.id}>
                      <CardHeader>
                        <CardTitle>{section.title} - Métriques</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid gap-4">
                          {section.metrics.map((metric, index) => (
                            <div
                              key={index}
                              className="p-4 border rounded-lg hover:shadow-sm transition-shadow"
                            >
                              <h4 className="font-semibold text-primary mb-2">
                                {metric.name}
                              </h4>
                              <p className="text-gray-600 mb-3">
                                {metric.description}
                              </p>

                              <div className="grid md:grid-cols-2 gap-3 text-sm">
                                <div>
                                  <span className="font-medium text-gray-700">
                                    Calcul:
                                  </span>
                                  <p className="text-gray-600 font-mono bg-gray-50 p-2 rounded mt-1">
                                    {metric.calculation}
                                  </p>
                                </div>
                                <div>
                                  <span className="font-medium text-gray-700">
                                    Interprétation:
                                  </span>
                                  <p className="text-gray-600 mt-1">
                                    {metric.interpretation}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ),
              )}
            </div>
          </TabsContent>

          {/* FAQ */}
          <TabsContent value="faq" className="space-y-4">
            {faq.map((item, index) => (
              <Card key={index}>
                <CardContent className="pt-6">
                  <h4 className="font-semibold text-primary mb-2">
                    {item.question}
                  </h4>
                  <p className="text-gray-600">{item.answer}</p>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
