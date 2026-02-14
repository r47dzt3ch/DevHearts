'use client';

import * as React from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Heart, HeartCrack } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ChartConfig, ChartContainer } from '../ui/chart';
import { useToast } from '@/hooks/use-toast';

const initialData = [{ status: 'Status', partnered: 65, single: 150 }];

const chartConfig = {
  partnered: {
    label: 'Partnered',
    color: 'hsl(var(--primary))',
  },
  single: {
    label: 'Single',
    color: 'hsl(var(--accent))',
  },
} satisfies ChartConfig;

export function RelationshipPoll() {
  const [data, setData] = React.useState(initialData);
  const [voted, setVoted] = React.useState(false);
  const { toast } = useToast();

  const handleVote = (status: 'partnered' | 'single') => {
    if (voted) {
      toast({
        title: 'Already Voted!',
        description: "We appreciate your enthusiasm, but you can only vote once.",
      });
      return;
    }
    
    setData((prevData) => {
      const newData = [...prevData];
      newData[0][status] += 1;
      return newData;
    });
    setVoted(true);
    toast({
      title: 'Vote Counted!',
      description: "Thanks for participating in the dev community poll!",
    });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 hover:text-primary">
          Relationship Status Poll
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 border-primary/20 shadow-lg shadow-primary/10">
        <Card className="border-none shadow-none">
          <CardHeader>
            <CardTitle className="font-headline">Are you coding solo?</CardTitle>
            <CardDescription>
              A totally anonymous and unscientific poll for the dev community.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-around mb-4">
              <Button
                variant="outline"
                className="gap-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground"
                onClick={() => handleVote('partnered')}
                disabled={voted}
              >
                <Heart />
                Partnered
              </Button>
              <Button
                variant="outline"
                className="gap-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                onClick={() => handleVote('single')}
                disabled={voted}
              >
                <HeartCrack />
                Single
              </Button>
            </div>
            <ChartContainer config={chartConfig} className="h-[100px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  accessibilityLayer
                  data={data}
                  layout="vertical"
                  margin={{ left: 0, top: 0, right: 0, bottom: 0 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="status"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    hide
                  />
                  <Bar
                    dataKey="partnered"
                    stackId="a"
                    fill="var(--color-partnered)"
                    radius={[5, 0, 0, 5]}
                  />
                  <Bar
                    dataKey="single"
                    stackId="a"
                    fill="var(--color-single)"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
}
